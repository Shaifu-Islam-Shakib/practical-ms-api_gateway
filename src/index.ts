import express from 'express';
import dotenv from 'dotenv'
//import mainRoutes from './routes/main.ts';
import morgan from 'morgan'
import cors from 'cors'
import { rateLimit } from 'express-rate-limit'
import helmet from "helmet";
import { configureRoute } from './utils.ts'

dotenv.config({ path: ".env" })
const app = express();
app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.use(morgan('dev'))
app.use(helmet())
const limiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutes
  limit: 5, // Limit each IP to 100 requests per `window` (here, per 15 minutes).
  handler: (req, res) => {
    res.status(429).json({ message: 'too many request,please try again later' })
  }
})

// Apply the rate limiting middleware to all requests.
app.use('/api', limiter)


//routes 
configureRoute(app)


const port = process.env.PORT || 8082
console.log(process.env.PORT);
app.listen(port, () => {
  console.log(`server running at ${port}`)
})
