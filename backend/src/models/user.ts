import mongoose, {Schema} from "mongoose";
import validator from 'validator';

interface IToken {
  token: string;
}

interface IUser {
  name: string;
  email: string;
  password: string;
  tokens: IToken[];
}

const tokenSchema = new Schema<IToken>(
  {
    token: {
      type: String,
      required: [true, 'Поле "token" должно быть заполнено'],
    }
  },
  {_id: false}
)

const userSchema = new Schema<IUser>({
  name: {
    type: String,
    minlength: [2, 'Минимальная длина поля "name" - 2'],
    maxlength: [30, 'Максимальная длина поля "name" - 30'],
    default: 'Ё-мое'
  },
  email: {
    type: String,
    required: [true, 'Поле "email" должно быть заполнено'],
    unique: true,
    validate: {
      validator: (v: string) => validator.isEmail(v),
      message: 'Поле "email" должно быть валидным email-адресом'
    }
  },
  password: {
    type: String,
    required: [true, 'Поле "password" должно быть заполнено'],
    minlength: [6, 'Минимальная длина поля "password" - 6'],
    select: false
  },
  tokens: {
    type: [tokenSchema],
    default: [],
    select: false
  }
})

export default mongoose.model<IUser>('user', userSchema);