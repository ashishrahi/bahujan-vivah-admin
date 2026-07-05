export const validateTherapyNote = (form: any) => {
    const errors: any = {};
  
    /* ---------- PATIENT ---------- */
    if (!form.user_id) {
      errors.user_id = "User is required";          
    }
  
    /* ---------- THERAPIST ---------- */
    if (!form.therapist_id) {
      errors.therapist_id = "Therapist is required";
    }
  
    /* ---------- NOTE TEXT ---------- */
    if (!form.noteText || !form.noteText.trim()) {
      errors.noteText = "Note is required";
    } else {
      /* Handle rich text empty case */
      const plainText = form.noteText.replace(/<[^>]*>/g, "").trim();
  
      if (!plainText) {
        errors.noteText = "Note cannot be empty";
      }
  
      if (plainText.length < 5) {
        errors.noteText = "Note must be at least 5 characters";
      }
  
      if (plainText.length > 10000) {
        errors.noteText = "Note is too long";
      }
    }
  
    /* ---------- DATE ---------- */
    if (!form.therapyDateTime) {
      errors.therapyDateTime = "Session date is required";
    } else {
      const selectedDate = new Date(form.therapyDateTime);
      const now = new Date();
  
      if (isNaN(selectedDate.getTime())) {
        errors.therapyDateTime = "Invalid date";
      }
  
      /* Future date check (optional) */
      // if (selectedDate > now) {
      //   errors.therapyDateTime = "Future date is not allowed";
      // }
    }
  
    /* ---------- TAGS ---------- */
    if (form.tags && Array.isArray(form.tags)) {
      const cleanedTags = form.tags.filter((t: string) => t?.trim());
  
      if (cleanedTags.length !== form.tags.length) {
        errors.tags = "Tags cannot be empty";
      }
  
      /* Optional: limit tags */
      if (cleanedTags.length > 10) {
        errors.tags = "Maximum 10 tags allowed";
      }
  
      /* Optional: duplicate check */
      const uniqueTags = new Set(cleanedTags);
      if (uniqueTags.size !== cleanedTags.length) {
        errors.tags = "Duplicate tags are not allowed";
      }
    }
  
    return errors;
  };