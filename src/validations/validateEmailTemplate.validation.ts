export const validateEmailTemplate = (form: any) => {
    const errors: any = {};
  
    if (!form.name?.trim()) {
      errors.name = "Template name is required";
    } else if (form.name.trim().length < 3) {
      errors.name = "Name must be at least 3 characters";
    }
  
    if (!form.subject?.trim()) {
      errors.subject = "Subject is required";
    }
  
    if (!form.description || form.description === "<p><br></p>") {
      errors.description = "Email content is required";
    }
  
    return errors;
  };