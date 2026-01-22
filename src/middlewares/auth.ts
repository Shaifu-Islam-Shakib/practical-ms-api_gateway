import { Request, Response, NextFunction } from 'express'
import axios from 'axios'
const auth = async (req: Request, res: Response, next: NextFunction) => {
  try {

    let token = req.headers?.authorization?.split(' ')[1]

    if (!token) {
      return res.status(401).json({
        message: 'Unauthorized'
      })
    }
    const { data } = await axios.post('http://127.0.0.1:4001/auth/token-verification', {
      token
    }, {
      headers: {
        ip: req.ip,
        "user-agent": req.headers['user-agent']
      }
    })

    next()
  } catch (err) {
    if (err instanceof Error) {
      return res.status(401).json({
        message: err.message
      })
    } else {
      return res.status(500).json({
        message: 'Internal server error'
      })
    }
  }
}
export default auth

