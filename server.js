import 'dotenv/config';
import express from "express";
import { registerRoute } from './src/routes/registerRoute.js';
import { loginRoute } from './src/routes/loginRoute.js';
import userRoutes from './src/routes/userRoutes.js';
import productRoutes from './src/routes/productRoute.js';
import apiKeyRoutes from './src/routes/apiKeyRoute.js';
import webhookRoutes from './src/routes/webhookRoutes.js';
import { changePasswordRoute } from './src/routes/changePasswordRoute.js';

const app = express();

app.use('/api/webhooks', express.raw({ type: 'application/json' }), (req, res, next) => {
  req.rawBody = req.body.toString('utf8');
  next();
});

app.use(express.json());

app.use("/api", registerRoute);
app.use("/api", loginRoute);
app.use("/api", changePasswordRoute)
app.use("/api", userRoutes);
app.use("/api", productRoutes);
app.use("/api", apiKeyRoutes);

app.use(webhookRoutes); 

const PORT = process.env.PORT || 5000;
app.listen(PORT, () => console.log(`Server started on port ${PORT}`));