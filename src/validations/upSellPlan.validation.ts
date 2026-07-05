export const validateUpSellPlan = (form: any, courses: any[]) => {
  const errors: any = {};
  const selectedCourse = courses?.find((c) => c._id === form.courseId);

  /* ---------- TITLE ---------- */
  if (!form.title?.trim()) {
    errors.title = "Plan title is required";
  } else if (form.title.trim().length < 3) {
    errors.title = "Title must be at least 3 characters";
  } else if (form.title.trim().length > 100) {
    errors.title = "Title cannot exceed 100 characters";
  }

  /* ---------- DESCRIPTION ---------- */
  if (!Array.isArray(form.description) || form.description.length === 0) {
    errors.description = "At least one bullet point is required";
  } else if (!form.description.some((d: string) => d.trim())) {
    errors.description = "Bullet points cannot be empty";
  }

  /* ---------- PRICE VALIDATION ---------- */
  const usd = Number(form.usdPrice);
  const inr = Number(form.inrPrice);

  if (form.usdPrice === "" || form.usdPrice === undefined) {
    errors.usdPrice = "USD price is required";
  } else if (isNaN(usd)) {
    errors.usdPrice = "USD price must be a valid number";
  } else if (usd <= 0) {
    errors.usdPrice = "USD price must be greater than 0";
  } else if (usd > 1000000) {
    errors.usdPrice = "USD price is too large";
  }

  if (form.inrPrice === "" || form.inrPrice === undefined) {
    errors.inrPrice = "INR price is required";
  } else if (isNaN(inr)) {
    errors.inrPrice = "INR price must be a valid number";
  } else if (inr <= 0) {
    errors.inrPrice = "INR price must be greater than 0";
  } else if (inr > 100000000) {
    errors.inrPrice = "INR price is too large";
  }

  /* ---------- USD vs INR EDGE CASE ---------- */
  // if (!errors.usdPrice && !errors.inrPrice) {
  //   if (usd > 0 && inr > 0 && inr < usd * 60) {
  //     errors.inrPrice = "INR price seems too low compared to USD price";
  //   }

  //   if (usd > 0 && inr > usd * 200) {
  //     errors.inrPrice = "INR price seems too high compared to USD price";
  //   }
  // }

  /* ---------- X + Y VALIDATION ---------- */
  /* ---------- X + Y VALIDATION ---------- */
  if (form.type === "X_PLUS_Y") {
    const buy = Number(form.buy);
    const free = Number(form.freeQuantity);

    // if (isNaN(buy) || buy <= 0) {
    //   errors.buy = "Buy quantity must be greater than 0";
    // }

    // if (isNaN(free) || free <= 0) {
    //   errors.freeQuantity = "Free quantity must be greater than 0";
    // }

    if (!form.courseId) {
      errors.courseId = "Please select a package";
    }

    /* -------- SESSION LIMIT VALIDATION -------- */
    // if (selectedCourse) {
    //   const totalSessions = Number(selectedCourse.sessionOffered);

    //   if (buy > totalSessions) {
    //     errors.buy = `Buy cannot exceed ${totalSessions} sessions`;
    //   }

    //   if (buy + free !== totalSessions) {
    //     errors.freeQuantity = `Buy + Free must equal ${totalSessions} sessions`;
    //   }
    // }

    /* Edge case: free cannot exceed buy */
    // if (buy > 0 && free > 0 && free >= buy) {
    //   errors.freeQuantity =
    //     "Free quantity cannot be equal to or greater than Buy quantity";
    // }

    /* Edge case: unrealistic offer */
    // if (buy > 0 && free > 0 && free > buy / 2) {
    //   errors.freeQuantity = "Free quantity is too high for this offer";
    // }
  }

  /* ---------- PERCENT VALIDATION ---------- */
  if (form.type === "PERCENT") {
    const discount = Number(form.discountPercent);

    if (
      form.discountPercent === undefined ||
      form.discountPercent === null ||
      form.discountPercent === ""
    ) {
      errors.discountPercent = "Discount percentage is required";
    } else if (isNaN(discount)) {
      errors.discountPercent = "Discount must be a number";
    } else if (discount <= 0) {
      errors.discountPercent = "Discount must be greater than 0";
    } else if (discount > 100) {
      errors.discountPercent = "Discount cannot exceed 100%";
    }

    /* Edge case: unrealistic discount */
    if (discount > 80) {
      errors.discountPercent = "Discount greater than 80% is not allowed";
    }

    if (!form.specializationId) {
      errors.specializationId = "Please select a session type";
    }
  }

  return errors;
};
