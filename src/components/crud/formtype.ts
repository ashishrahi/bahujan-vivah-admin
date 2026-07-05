import {
  states,
  languages,
  bankNames,
  postgraduateCourses,
  undergraduateCourses,
} from "../../data/data";

export type FieldType =
  | "text"
  | "email"
  | "date"
  | "select"
  | "textarea"
  | "file";

export interface Field {
  name: string;
  label: string;
  options?: any;
  type: FieldType;
  optional?: boolean;
  maxLength?: number;
  multiple?: boolean;
  placeholder?: string;
  accept?: string; // Accept file types (e.g., images)
}

export interface Step {
  step: string;
  title: string;
  fields: Field[];
}

export const steps: Step[] = [
  {
    step: "Step 1",
    title: "Personal Details",
    fields: [
      {
        name: "title",
        type: "select",
        label: "Title",
        optional: true,
        options: ["Dr.", "Mr.", "Mrs.", "Ms.", "Mx.", "Prof."],
      },
      {
        name: "firstName",
        type: "text",
        label: "First Name*",
        placeholder: "Enter your first name",
      },
      {
        name: "lastName",
        type: "text",
        label: "Last Name*",
        placeholder: "Enter your last name",
      },
      {
        name: "email",
        type: "email",
        label: "E-mail Address",
        placeholder: "Enter your E-mail Address",
      },
      {
        name: "gender",
        type: "select",
        label: "Gender*",
        options: ["male", "female", "others"],
      },
      {
        name: "dateOfBirth",
        type: "date",
        label: "Date of Birth",
        placeholder: "Enter your D.O.B",
      },
      {
        name: "mobile",
        type: "text",
        maxLength: 10,
        label: "Phone Number",
        placeholder: "Enter your phone number",
      },
      {
        name: "order",
        type: "text",
        maxLength: 2,
        label: "Order Number*",
        placeholder: "Enter therapist order",
      },
    ],
  },
  {
    title: "Academic Details",
    step: "Step 2",
    fields: [
      {
        name: "highSchoolinstitutionName",
        type: "text",
        label: "10th Percentage(%)",
        placeholder: "Enter your 10th Percentage(%)",
      },
      {
        name: "highSchoolcompletionYear",
        type: "text",
        label: "Completion Year (10th)",
        placeholder: "Enter Completion Year",
      },
      {
        name: "intermediateinstitutionName",
        type: "text",
        label: "12th Percentage(%)",
        placeholder: "Enter your 12th Percentage(%)",
      },
      {
        name: "intermediatecompletionYear",
        type: "text",
        label: "Completion Year (12th)",
        placeholder: "Enter Completion Year",
      },
      {
        name: "graduation",
        type: "select",
        label: "Graduation",
        options: undergraduateCourses,
      },
      {
        name: "graduatesubject",
        type: "text",
        label: "Graduation (SUBJECT)",
        placeholder: "Enter specialization subject",
      },
      {
        name: "graduationinstitutionName",
        type: "text",
        label: "Graduation Institution Name",
        placeholder: "Enter Institute Name",
      },
      {
        name: "graduationcompletionYear",
        type: "text",
        label: "Graduation Completion Year",
        placeholder: "Enter Completion Year",
      },
      {
        name: "postgraduation",
        type: "select",
        label: "Post Graduation",
        options: postgraduateCourses,
      },
      {
        name: "postsubject",
        type: "text",
        label: "Post Graduation (SUBJECT)",
        placeholder: "Enter post specialization subject",
      },
      {
        name: "postgraduationinstitutionName",
        type: "text",
        label: "Post Graduation Institute Name",
        placeholder: "Enter Institute Name",
      },
      {
        name: "postgraduationcompletionYear",
        type: "text",
        label: "Post Graduation Year",
        placeholder: "Enter Completion Year",
      },
      {
        name: "phd",
        type: "text",
        optional: true,
        label: "PhD Course Name (Optional)",
        placeholder: "Enter PhD course name",
      },
      {
        name: "phdinstitutionName",
        type: "text",
        optional: true,
        label: "PhD Institution Name (Optional)",
        placeholder: "Enter Institute Name",
      },
      {
        name: "phdsubject",
        type: "text",
        optional: true,
        label: "PhD Subject (Optional)",
        placeholder: "Enter PhD subject",
      },
      {
        name: "phdcompletionYear",
        type: "text",
        optional: true,
        label: "PhD Completion Year (Optional)",
        placeholder: "Enter Completion Year",
      },
      {
        name: "phdspecialization",
        type: "text",
        optional: true,
        label: "PhD Specialization (Optional)",
        placeholder: "Enter PhD specialization",
      },
    ],
  },
  {
    title: "Professional Details",
    step: "Step 3",
    fields: [
      {
        name: "adharNumber",
        type: "text",
        label: "Aadhar Card Number",
        maxLength: 12,
        placeholder: "Enter your Adhar Card Number",
      },
      {
        name: "panNumber",
        type: "text",
        label: "Pan Card Number",
        placeholder: "Enter your Pan Card Number",
      },
      {
        name: "license",
        type: "text",
        optional: true,
        label: "License / Registration (optional)",
        placeholder: "Enter your License Number here",
      },
      {
        name: "specialization",
        type: "select",
        label: "Specialization",
        multiple: true,
        options: [],
      },
      {
        name: "specialtyTags",
        type: "select",
        label: "Specialty Tags (Optional)",
        multiple: true,
        optional: true,
        options: [
          "Anxiety & panic",
          "Depression",
          "Relationships",
          "Trauma & PTSD",
          "Burnout",
          "Grief & loss",
          "LGBTQ+ affirming",
          "Teen therapy",
        ],
      },
      {
        name: "experience",
        type: "select",
        label: "Experience (in Years)",
        options: ["1", "2", "3", "4", "5", "6", "7", "8", "9", "10"],
      },
      {
        name: "languages",
        type: "select",
        multiple: true,
        label: "Language Spoken",
        options: languages,
      },
      {
        name: "bio",
        type: "textarea",
        optional: true,
        label: "Bio (in 60-80 words)",
      },
    ],
  },
  {
    title: "Address Details",
    step: "Step 4",
    fields: [
      {
        name: "addressLine1",
        type: "text",
        label: "Address Line 1",
        placeholder: "Enter your Address Line 1",
      },
      {
        name: "addressLine2",
        type: "text",
        label: "Address Line 2",
        placeholder: "Enter your Address Line 2",
      },
      {
        name: "landmark",
        type: "text",
        label: "Landmark",
        placeholder: "Enter your landmark",
      },
      {
        name: "pincode",
        type: "text",
        label: "Pin Code / Zip Code",
        placeholder: "Enter your pin Code",
      },
      {
        name: "country",
        type: "select",
        label: "Country",
        options: ["India"],
      },
      {
        name: "state",
        type: "select",
        label: "State",
        options: states,
      },
      {
        name: "city",
        type: "text",
        label: "City",
        placeholder: "Enter your City",
      },
    ],
  },
  {
    title: "Bank Account Details",
    step: "Step 5",
    fields: [
      {
        name: "accountNumber",
        type: "text",
        label: "Bank Account Number",
        placeholder: "Enter your Account Number",
      },
      {
        name: "ifscCode",
        type: "text",
        label: "IFSC Code",
        placeholder: "Enter your IFSC Code",
      },
      {
        name: "bankName",
        type: "select",
        label: "Bank Name",
        options: bankNames,
      },
      {
        name: "accountHolder",
        type: "text",
        label: "Account Holder Name",
        placeholder: "Enter your Account Holder Name",
      },
      {
        name: "branchName",
        type: "text",
        label: "Branch Name",
        placeholder: "Enter your Branch Name",
      },
      {
        name: "accountType",
        type: "text",
        label: "Account Type",
        placeholder: "Enter your Account Type",
      },
    ],
  },
  {
    title: "Document Upload",
    step: "Step 6",
    fields: [
      {
        name: "profileImage",
        type: "file",
        label: "Profile Picture",
        accept: "image/*", // Accept only images
      },
      {
        name: "highschoolImg",
        type: "file",
        label: "High School Certificate Image",
        accept: "image/*", // Accept only images
      },
      {
        name: "intermediateImg",
        type: "file",
        label: "Intermediate Certificate Image",
        accept: "image/*", // Accept only images
      },
      {
        name: "graduationImg",
        type: "file",
        label: "Graduation Certificate Image",
        accept: "image/*", // Accept only images
      },
      {
        name: "postGraduationImg",
        type: "file",
        label: "Post Graduation Certificate Image",
        accept: "image/*", // Accept only images
      },
      {
        name: "phdImg",
        type: "file",
        optional: true,
        label: "PhD Certificate Image (Optional)",
        accept: "image/*",
      },
    ],
  },
  {
    title: "Price / Service Charges Details",
    step: "Step 6",
    fields: [
      {
        name: "inrPrice",
        type: "text",
        label: "Price (in INR)",
        placeholder: "Enter your INR Price",
      },
      {
        name: "serviceChargeInr",
        type: "text",
        label: "Therapist Service charge (INR)",
        placeholder: "Enter therapist service charge (in INR)",
      },
      {
        name: "usdPrice",
        type: "text",
        label: "Price (in USD)",
        placeholder: "Enter your USD Price",
      },
      {
        name: "serviceChargeUsd",
        type: "text",
        label: "Therapist Service charge (USD)",
        placeholder: "Enter therapist service charge (in USD)",
      },
    ],
  },
];
