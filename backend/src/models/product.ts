import mongoose, {Schema} from "mongoose";
import fs from "fs"
import path from 'path';
import { UPLOAD_PATH } from "../config";

interface IImage {
  fileName: string; 
  originalName: string;
}

interface IProduct {
  title: string;
  image: IImage;
  category: string;
  description?: string;
  price: number | null;
}

const imageSchema = new Schema<IImage>({
  fileName: {
    type: String,
    required: [true, 'Поле "fileName" должно быть заполнено']
  },
  originalName: {
    type: String,
    required: [true, 'Поле "originalName" должно быть заполнено'],
  },
})

const productSchema = new Schema<IProduct>({
  title: {
    type: String,
    required: [true, 'Поле "title" должно быть заполнено'],
    minlength: [2, 'Минимальная длина поля "title" - 2'],
    maxlength: [30, 'Максимальная длина поля "title" - 30'],
    unique: true
  },

  image: {
    type: imageSchema,
    required: [true, 'Поле "image" должно быть заполнено']
  },

  category: {
    type: String,
    required: [true, 'Поле "category" должно быть заполнено'],
  },

  description: {
    type: String,
  },

  price: {
    type: Number,
    default: null
  },
})

productSchema.post('findOneAndDelete', (doc: IProduct | null) => {
  if(doc?.image?.fileName) {
    const filePath = path.join(
      __dirname,
      '..',
      'public',
      UPLOAD_PATH,
      path.basename(doc.image.fileName)
    );
    fs.unlink(filePath, () => {})
  }
})

export default mongoose.model<IProduct>('product', productSchema);