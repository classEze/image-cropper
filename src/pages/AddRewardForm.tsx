import FlatContainer from "@/components/Container/FlatContainer";
import FlexBox from "@/components/Container/FlexBox";
import { InputField } from "@/components/InputField/InputField";
import { TextAreaField } from "@/components/InputField/InputField";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormMessage,
} from "@/components/ui/form";
import { Separator } from "@/components/ui/separator";
import { zodResolver } from "@hookform/resolvers/zod"
import { useForm } from "react-hook-form"
import { z } from "zod"
import type { AddRewardProps } from "./reward.types";
import { LoaderCircle } from "lucide-react";
// import Typography from "@/components/Typography";
// import Stack from "@/components/Container/Stack";
import React from "react";
// import CustomModal from "@/components/CustomModal";
import type { AppErrorResponse } from "@/types/utility.types";
// import { Cropper, type CropperRef } from "react-advanced-cropper";
import 'react-advanced-cropper/dist/style.css';
import 'react-advanced-cropper/dist/themes/classic.css';
// import {  getImageFromCanvas } from "../../utils/imageEdit";
// import { Tooltip, TooltipContent, TooltipTrigger } from "@/components/ui/tooltip";
import { makeApiRequest } from "@/utils/axiosInstance";
import handleApiRequestError from "@/utils/handleApiRequestError";
import type { ServerTemplateResponse } from "@/types/response.types";

const formSchema = z.object({
  name: z.string().min(2, {
    message: "Reward Name is required.",
  }),
  description: z.string()
  .min(10, {message:"Description must be between 10 - 100 characters"})
  .max(100, {message:"Description must be between 10 - 100 characters"}),
   points_required: z.coerce.number({message:"This field cannot be blank"}).refine(val => Number(val) > 0 , "Points Required must be greater than zero"),
    quantity: z.coerce.number({message:"This field cannot be blank"}).refine(val => Number(val) > 0 , "Reward Quantity Must be greater than zero"),
})

function AddRewardDialog({open, setOpen, submitHandler,...props} : AddRewardProps) {



const form = useForm<z.infer<typeof formSchema>>({
    resolver: zodResolver(formSchema),
  })

  // LOCAL REFS & STATE
  // const inputRef = React.useRef<HTMLInputElement>(null);
  // const imageCropperModalRef = React.useRef<CustomModalHandle>(null);

  // const [imgUrl, setImgUrl] = React.useState<string>("");
  // const cropperRef = React.useRef<CropperRef>(null);
  // const [croppedImageFIle, setCroppedImageFile] = React.useState<File | null>(null);
  const [loading, setLoading] = React.useState(false);
  // const [croppedImageUrl, setCroppedImageUrl] = React.useState<string>("");
  
  // SIDE EFFECTS

  // HELPERS

  // Submits all form data and cropped image to the backend
  async function onSubmit(data: z.infer<typeof formSchema>) {
    // if(!croppedImageFIle){
    //   // showWarningToast("No Image File was uploaded, do you wish to continue ?");
    // }
                setLoading(true);
                const res = await makeApiRequest<ServerTemplateResponse<string>, AppErrorResponse>(
                  "/rewards", "BFF_SERVICE", "POST", data
                )
                setLoading(false)
                if(res.isSuccess){
                  // removeFIle()
                      submitHandler();
                      setOpen(false);
                      form.reset()
                  }
                else {
                  handleApiRequestError(res)
                }
              }


  // this handler triggers on clicking the crop button on the image cropping dialog
  // gets the cropped image from the canvas and creates a new image file as well as temporary data url for preview
  //  async function handleCrop(){
  //   const cropper = cropperRef.current;
  //   if (cropper) {
  //     const canvas = cropper.getCanvas();
  //     if (canvas) {
  //       const {dataUrl,file} = await getImageFromCanvas(canvas);
  //       setCroppedImageUrl(dataUrl);
  //       setCroppedImageFile(file);
  //     }
  //   }
  //   imageCropperModalRef.current?.dismiss()
  // };


  // this handler triggers on clicking the upload file area. It triggers the device file upload menu
    //  function triggerFileUpload() {
    //   if (inputRef.current) {
    //     inputRef.current.value = "";
    //     (inputRef.current as HTMLInputElement).click();
    //   }
    // }
  

  // this handler triggers on clicking the crop button on the image cropping dialog
  // gets the cropped image from the canvas and creates a new image file as well as temporary data url for preview
    // async function handleFileUpload(event: React.ChangeEvent<HTMLInputElement>) {
    //   const _file = event.target.files?.[0];
    //   if(!_file) return;

    //     const reader = new FileReader();
    //     reader.onloadend = () => {
    //       setImgUrl(reader.result as string);
    //       imageCropperModalRef.current?.show();
    //     };
    //     reader.onerror = () => {
    //       console.error("Error reading file");
    //     }
    //     reader.readAsDataURL(_file);
    // }


    
    // function removeFIle() {
    //   if(inputRef.current) {
    //     inputRef.current.value = "";
    //   }
    //   setImgUrl("");
    //   setCroppedImageUrl("");
    //   setCroppedImageFile(null);
    //   if(imageCropperModalRef.current){
    //     imageCropperModalRef.current?.dismiss();
    //   }
    // }

    function cancelAddReward() {
      // removeFIle();
      setOpen(false);
    }

    return ( 
      <>
            <Dialog open={open} onOpenChange={() => setOpen(!open)}>
              <DialogContent className="rounded-md p-0">
                <DialogHeader>
                  <DialogTitle className="px-5 pt-2 text-2xl">Add Reward</DialogTitle>
                  <Separator/>
                  </DialogHeader>  
                  <Form {...form} {...props}>
                    <form onSubmit={form.handleSubmit(onSubmit)}>
                    <FlatContainer className="p-7 pt-0  [&>:not(:last-child)]:mb-4">
                    <FormField
                        control={form.control}
                        name="name"
                        render={({ field }) => (
                        <FormItem>
                        <FormControl>
                            <InputField placeholder="e.g Electric Jug" label="Reward Name" {...field}/>
                        </FormControl>
                        <FormMessage />
                        </FormItem>
                        )}
                        />
                    <FormField
                        control={form.control}
                        name="description"
                        render={({ field }) => (
                        <FormItem>
                        <FormControl>
                            <TextAreaField className="h-16" rows={5} placeholder="enter product description"  label="Reward Description" {...field}/>
                        </FormControl>
                        <FormMessage />
                        </FormItem>
                        )}
                    />                   
                    <FormField
                        control={form.control}
                        name="points_required"
                        render={({ field }) => (
                        <FormItem>
                        <FormControl>
                            <InputField type="number" placeholder="e.g 100" label="Points Required" {...field}/>
                        </FormControl>
                        <FormMessage />
                        </FormItem>
                        )}
                    />
                    <FormField
                        control={form.control}
                        name="quantity"
                        render={({ field }) => (
                        <FormItem>
                        <FormControl>
                            <InputField type="number" placeholder="e.g 100" label="Available Quantity" {...field}/>
                        </FormControl>
                        <FormMessage />
                        </FormItem>
                        )}
                    />
                    {/* {
                      croppedImageUrl ?
                      <Stack className="gap-2">
                        <Typography className="bg-black/10 p-3">
                          Image Preview
                        </Typography>
                        <FlexBox className="justify-center items-center gap-3">
                          <img src={croppedImageUrl} alt="image upload" className="size-[250px]"/>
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
    
                     <Stack className="p-7 border items-center justify-center gap-1 bg-greybg cursor-pointer rounded-md"  onClick={triggerFileUpload}>
                          <InputField type="file" accept="image/*" ref={inputRef} className="hidden" onChange={handleFileUpload}/>
                          <Upload className="text-primary border-primary border rounded-full size-9 p-1" />
                          <Typography>
                            Tap here to upload your image
                          </Typography>
                          <Typography className="text-muted-foreground text-sm">
                            JPG or PNG. File size, no more than 10MB
                          </Typography>
                      </Stack>
                     }  */}
                    </FlatContainer>
                   
              <FlexBox className="justify-end gap-3 bg-greybg py-3 pr-3">
                       <Button variant="outline" className="w-40" type="button" onClick={cancelAddReward}>Cancel</Button>
                       <Button disabled={loading}  className="w-40" type="submit">
                          { loading ? <LoaderCircle size="50" className="spinning-loader inline-block" /> : "Add Reward"}
                        </Button>

             </FlexBox>
          </form>
        </Form>
            </DialogContent>
            </Dialog>

            {/* <CustomModal ref={imageCropperModalRef} title="Crop Image" className="w-[900px] h-[540px] relative" onOpen={() => setOpen(false)} onDismiss={() => {setOpen(true)}}>
                 <Cropper
                      ref={cropperRef}
                      src={imgUrl}
                      stencilProps={{
                        aspectRatio: 1,
                      }}
                      onChange={() => {}}
                      backgroundClassName="bg-red-500"
                    />
                 <FlexBox className="absolute left-0 -bottom-27 gap-3 bg-black/70 items-center justify-end w-full p-2">
                    <Button className="w-55" variant="destructive" onClick={removeFIle}>Cancel</Button>
                    <Button className="w-55" variant="secondary" onClick={handleCrop}>Crop</Button>
                </FlexBox>
            </CustomModal> */}
            </>
    )
}
export default AddRewardDialog

