import FlexBox from "@/components/Container/FlexBox";
import { Button } from "@/components/ui/button";
import {  LoaderCircle, Trash, Upload } from "lucide-react";
import Stack from "@/components/Container/Stack";
import React from "react";
import CustomModal from "@/components/CustomModal";
import type {  CustomModalHandle } from "@/types/utility.types";
import { Cropper, type CropperRef } from "react-advanced-cropper";
import 'react-advanced-cropper/dist/style.css';
import 'react-advanced-cropper/dist/themes/classic.css';
import {  downloadImage, getImageFromCanvas } from "@/utils/imageEdit";
import { Tooltip, TooltipContent, TooltipTrigger } from "@/components/ui/tooltip";
import FlatContainer from "@/components/Container/FlatContainer";

function UploadImageDialog( ) {

  // LOCAL REFS & STATE
  const inputRef = React.useRef<HTMLInputElement>(null);
  const imageCropperModalRef = React.useRef<CustomModalHandle>(null);

  const [imgUrl, setImgUrl] = React.useState<string>("");
  const cropperRef = React.useRef<CropperRef>(null);
  const [croppedImageFIle, setCroppedImageFile] = React.useState<File | null>(null);
  const [croppedImageUrl, setCroppedImageUrl] = React.useState<string>("");
    const [loading, setLoading] = React.useState(false);
    const [aspectRatio, setAspectRatio] = React.useState(1.3333);
  

  // HELPERS
  // Submits all form data and cropped image to the backend
  async function onSubmit() {
    if(!croppedImageFIle){
      console.log("VALIDATION ERROR", "Please Upload an image file to continue");
      return;
    }

    if((croppedImageFIle.size / (1024 * 1024)) > 1){
            console.log("FILE SIZE TOO LARGE", "Please upload a smaller file to continue");
             return;
    }
    const formData = new FormData()
    formData.append("image", croppedImageFIle)               
  }

 function downloadFile(){
   downloadImage(croppedImageUrl)
 }


  // this handler triggers on clicking the crop button on the image cropping dialog
  // gets the cropped image from the canvas and creates a new image file as well as temporary data url for preview
   async function handleCrop(){
    const cropper = cropperRef.current;
    if (cropper) {
      const canvas = cropper.getCanvas();
      if (canvas) {
        const {dataUrl,file} = await getImageFromCanvas(canvas);
        setCroppedImageUrl(dataUrl);
        setCroppedImageFile(file);
      }
    }
    imageCropperModalRef.current?.dismiss()
  };


  // this handler triggers on clicking the upload file area. It triggers the device file upload menu
     function triggerFileUpload() {
      if (inputRef.current) {
        inputRef.current.value = "";
        (inputRef.current as HTMLInputElement).click();
      }
    }
  

  // this handler triggers on clicking the crop button on the image cropping dialog
  // gets the cropped image from the canvas and creates a new image file as well as temporary data url for preview
    async function handleFileUpload(event: React.ChangeEvent<HTMLInputElement>) {
      const _file = event.target.files?.[0];
      if(!_file) return;

        const reader = new FileReader();
        reader.onloadend = () => {
          setImgUrl(reader.result as string);
          imageCropperModalRef.current?.show();
        };
        reader.onerror = () => {
          console.error("Error reading file");
        }
        reader.readAsDataURL(_file);
    }


    
    function removeFIle() {
      if(inputRef.current) {
        inputRef.current.value = "";
      }
      setImgUrl("");
      setCroppedImageUrl("");
      setCroppedImageFile(null);
      if(imageCropperModalRef.current){
        imageCropperModalRef.current?.dismiss();
      }
    }

    function cancelAddReward() {
      removeFIle();
    }

    return ( 
               <>
                  <FlatContainer className="min-h-screen flex flex-col items-center justify-center px-80">
                    {
                      croppedImageUrl ?
                      <Stack className="gap-3 bg-greybg">
                        <p className="bg-black/10 py-5 text-center">
                          Image Preview
                        </p>
                        <FlexBox className="justify-center items-center gap-3">
                          <img src={croppedImageUrl} alt="image upload" style={{ width: aspectRatio === 1.7778 ? "533.34px" : aspectRatio === 1.3333 ? "399.99px" : "300px", height:"300px"}}/>
                          <Tooltip>
                            <TooltipTrigger asChild>
                              <Trash className="cursor-pointer border-b-2 border-red-500 text-red-600" onClick={removeFIle}/>
                            </TooltipTrigger>
                            <TooltipContent>
                              <p> Remove Image</p>
                            </TooltipContent>
                          </Tooltip>
                        </FlexBox>
                        </Stack>
                      :
    
                     <Stack className="p-20 border items-center justify-center gap-1 bg-greybg cursor-pointer rounded-md"  onClick={triggerFileUpload}>
                          <input type="file" accept="image/*" ref={inputRef} className="hidden" onChange={handleFileUpload}/>
                          <Upload className="text-primary border-primary border rounded-full size-9 p-1" />
                          <p>
                            Tap here to upload your image
                          </p>
                          <p className="text-muted-foreground text-sm">
                            Any file type is allowed
                          </p>
                      </Stack>
                     } 
                      <FlexBox className="justify-end gap-3 bg-black/10 p-3 py-3 pr-3">
                       <Button variant="outline" className="w-40" type="button" onClick={cancelAddReward}>Cancel</Button>
                       <Button disabled={loading || !croppedImageFIle}  className="w-40" onClick={downloadFile}>
                          { loading ? <LoaderCircle size="50" className="spinning-loader inline-block" /> : "Download Image"}
                        </Button>
                      </FlexBox>
                     </FlatContainer>
           

            <CustomModal ref={imageCropperModalRef} title="Crop Image" className="w-225 h-135 relative" >
              <FlexBox className="p-3 gap-3">
                   <p>Aspect Ratio</p>
                   <select className="h-10 border-2" value={aspectRatio} onChange={(e: React.ChangeEvent<HTMLSelectElement>) => setAspectRatio(Number(e.target.value))}>
                     <option value={1.7778}> 16/9</option>
                     <option value={1.3333}> 4/3</option>
                     <option value={1}> 1</option>

                   </select>
                </FlexBox>
                 <Cropper
                      ref={cropperRef}
                      src={imgUrl}
                      stencilProps={{
                        aspectRatio:aspectRatio,
                      }}
                      onChange={() => {}}
                    />
                 <FlexBox className="absolute left-0 -bottom-27 gap-3 bg-black/70 items-center justify-end w-full p-2">
                    <Button className="w-55" variant="destructive" onClick={removeFIle}>Cancel</Button>
                    <Button className="w-55" variant="secondary" onClick={handleCrop}>Crop</Button>
                </FlexBox>
            </CustomModal>
            </>
    )
}
export default UploadImageDialog

