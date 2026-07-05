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
        name: "organizationId",
        type: "select",
        label: "Organization Name",
        options: [],
      },
    ],
  },
  {
    title: "Address Details",
    step: "Step 2",
    fields: [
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
