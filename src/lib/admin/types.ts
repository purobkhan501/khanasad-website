export type AdminFormState = {
  status: "idle" | "success" | "error";
  message?: string;
  errors?: Record<string, string>;
};

export const initialAdminFormState: AdminFormState = { status: "idle" };
