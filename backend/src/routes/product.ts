import { Router } from "express";
import { getProducts,createProduct, updateProduct, deleteProduct } from "../controllers/products";
import { validateProductBody, validateObjId, validateProductUpdateBody } from '../middlewares/validators';
import auth from '../middlewares/auth'

const router = Router();

router.get('/', getProducts)

router.post('/', auth, validateProductBody, createProduct)

router.delete('/:productId', auth, validateObjId, deleteProduct)

router.patch('/:productId', auth, validateObjId, validateProductUpdateBody, updateProduct)

export default router