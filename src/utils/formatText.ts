export const formatErrorMessage = (message:string) => {
    return message.toUpperCase().replace(/_/g, " ") 
  }

  export const sluggifyName = (name: string) => {
    return name.toLowerCase().replace(/\s+/g, '-');
  }

  export const deSluggifyName = (slug: string) => {
    return slug.replace(/-/g, ' ').replace(/\b\w/g, char => char.toUpperCase());
  }