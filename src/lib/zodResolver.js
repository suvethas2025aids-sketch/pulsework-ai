import { toNestErrors, validateFieldsNatively } from "@hookform/resolvers";
import { appendErrors } from "react-hook-form";

function parseIssues(issues, validateAllFieldCriteria) {
  const errors = {};
  const queue = [...issues];

  while (queue.length > 0) {
    const issue = queue.shift();
    const path = Array.isArray(issue.path) ? issue.path.join(".") : "";
    const code = issue.code ?? "validation";
    const message = issue.message ?? "Invalid value";

    if (Array.isArray(issue.unionErrors)) {
      for (const unionError of issue.unionErrors) {
        if (Array.isArray(unionError?.issues)) queue.push(...unionError.issues);
        else if (Array.isArray(unionError?.errors)) queue.push(...unionError.errors);
      }
    }

    if (Array.isArray(issue.errors)) {
      for (const branchIssues of issue.errors) {
        if (Array.isArray(branchIssues)) queue.push(...branchIssues);
      }
    }

    if (!errors[path]) {
      errors[path] = { message, type: code };
    } else if (validateAllFieldCriteria) {
      const existingTypes = errors[path].types;
      const existingMsg = existingTypes?.[code];
      errors[path] = appendErrors(
        path,
        validateAllFieldCriteria,
        errors,
        code,
        existingMsg ? [].concat(existingMsg, message) : message
      );
    }
  }

  return errors;
}

export function zodResolver(schema, schemaOptions, resolverOptions = {}) {
  return async (values, _, options) => {
    const result = await schema.safeParseAsync(values, schemaOptions);

    if (result.success) {
      if (options.shouldUseNativeValidation) {
        validateFieldsNatively({}, options);
      }
      return {
        errors: {},
        values: resolverOptions.raw ? values : result.data,
      };
    }

    const rawIssues = result.error?.issues ?? result.error?.errors ?? [];
    const fieldErrors = parseIssues(
      rawIssues,
      !options.shouldUseNativeValidation && options.criteriaMode === "all"
    );

    return {
      values: {},
      errors: toNestErrors(fieldErrors, options),
    };
  };
}
