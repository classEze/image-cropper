import type { Area } from "@/types/utility.types";

const createImage = (url:string) : Promise<HTMLImageElement> =>
  new Promise((resolve, reject) => {
    const image = new Image();
    image.addEventListener('load', () => resolve(image));
    image.addEventListener('error', (error) => reject(error));
    image.setAttribute('crossOrigin', 'anonymous');
    image.src = url;
  });


const getCroppedImage = async (imgUrl:string, width: number, height: number, croppedAreaPixels: Area) : Promise<{ dataUrl: string; file: File | null }> => {
  const image = await createImage(imgUrl)
  const canvas = document.createElement('canvas')
  const ctx = canvas.getContext('2d')

  canvas.width = width
  canvas.height = height

  const scaleX = image.naturalWidth / image.width
  const scaleY = image.naturalHeight / image.height


  ctx?.drawImage(
    image,
    croppedAreaPixels.x * scaleX,
    croppedAreaPixels.y * scaleY,
    croppedAreaPixels.width * scaleX,
    croppedAreaPixels.height * scaleY,
    0,
    0,
    width,
    height
  )

const dataUrl = canvas.toDataURL('image/jpeg', 0.9);
return new Promise((resolve) => {
    canvas.toBlob((blob) => {
      if (!blob) {
        console.error('Canvas to Blob conversion failed!');
        resolve({ dataUrl, file: null });
        return;
      }
      const file = new File([blob], 'cropped_image.jpeg', { type: 'image/jpeg' });
      resolve({ dataUrl, file });
    }, 'image/jpeg', 0.8);
  });
}

const getImageFromCanvas = (canvas: HTMLCanvasElement) : Promise<{ dataUrl: string; file: File | null }> => {
  const dataUrl = canvas.toDataURL('image/jpeg', 0.9);
  return new Promise((resolve) => {
      canvas.toBlob((blob) => {
        if (!blob) {
          console.error('Canvas to Blob conversion failed!');
          resolve({ dataUrl, file: null });
          return;
        }
        const file = new File([blob], 'cropped_image.jpeg', { type: 'image/jpeg' });
        resolve({ dataUrl, file });
      }, 'image/jpeg', 0.8);
    });
}

const downloadImage = (url:string) => {
      const link = document.createElement('a');
      link.href = url;
      link.download = 'cropped_image.jpeg'; // You can make this dynamic if needed
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
}

export {
   getCroppedImage, downloadImage,createImage,getImageFromCanvas
}