import { Router } from "express";
import { getCurrentUser, login, register, logout, refreshAccessToken } from "../controllers/auth";
import { validateAuthentication, validateUserBody } from '../middlewares/validators';
import auth from '../middlewares/auth'

const router = Router()

router.get('/user', auth, getCurrentUser)
router.post('/login', validateAuthentication, login)
router.post('/register', validateUserBody, register)
router.get('/logout', logout)
router.get('/token', refreshAccessToken)

export default router