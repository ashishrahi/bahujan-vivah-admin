import { states } from "../../data/data";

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
    title: "General Details",
    fields: [
      {
        name: "name",
        type: "text",
        label: "Company Name*",
        placeholder: "Enter Company name",
      },
      {
        name: "industry",
        type: "select",
        label: "Industry",
        options: ["corporate", "education", "non-profit", "government"],
      },
      {
        name: "email",
        type: "email",
        label: "E-mail Address",
        placeholder: "Enter company E-mail Address",
      },
      {
        name: "phone",
        type: "text",
        maxLength: 10,
        label: "Phone Number",
        placeholder: "Enter company phone number",
      },
      {
        name: "website",
        type: "text",
        label: "Website",
        placeholder: "Mention their website",
      },
    ],
  },
  {
    title: "Address Details",
    step: "Step 4",
    fields: [
      {
        name: "addressLine",
        type: "text",
        label: "Address Line",
        placeholder: "Enter company Address Line",
      },
      {
        name: "pincode",
        type: "text",
        label: "Pin Code / Zip Code",
        placeholder: "Enter company pin Code",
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
        placeholder: "Enter company City",
      },
    ],
  },
];
