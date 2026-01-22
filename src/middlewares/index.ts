import {RequestHandler}  from 'express'
import auth from './auth.ts'
interface MiddleWares{
  [key:string]:RequestHandler
}
const middlewares:MiddleWares = {auth}
export default middlewares