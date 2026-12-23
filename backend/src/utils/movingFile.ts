import { existsSync, mkdirSync } from 'fs';
import { rename } from 'fs/promises';
import { basename, join } from 'path';

export default async function movingFile(
  imagePath: string,
  from: string,
  to: string,
) {
  const fileName = basename(imagePath);
  const imagePathTemp = join(from, fileName);
  const imagePathPermanent = join(to, fileName);

  if(!existsSync(imagePathTemp)) {return}

  mkdirSync(to, {recursive: true});
  await rename(imagePathTemp, imagePathPermanent);
}