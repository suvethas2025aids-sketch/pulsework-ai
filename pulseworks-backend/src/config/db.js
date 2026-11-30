
import mongoose from 'mongoose';

const connectDB = async () => {
    try {
        await mongoose.connect(process.env.MONGO_URL);

        console.log('[pulseworks-backend] Database Connected Successfully');
    } catch (error) {
        console.error(
            '[pulseworks-backend] Database Connection Failed:',
            error.message
        );
        throw error;
    }
};

export default connectDB;
