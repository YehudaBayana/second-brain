import { create } from "zustand";

export type ToastVariant = "success" | "error" | "warning" | "info";

export interface ToastAction {
  label: string;
  onClick: () => void;
}

export interface Toast {
  id: string;
  message: string;
  variant: ToastVariant;
  action?: ToastAction;
}

export interface TriggerToastInput {
  type: ToastVariant;
  message: string;
  action?: ToastAction;
}

interface ToastStoreState {
  toasts: Toast[];
  triggerToast: (input: TriggerToastInput) => string;
  removeToast: (id: string) => void;
}

let nextToastId = 0;

export const useToastStore = create<ToastStoreState>((set) => ({
  toasts: [],
  triggerToast: ({ type, message, action }) => {
    const id = `toast-${++nextToastId}`;
    set((state) => ({
      toasts: [...state.toasts, { id, message, variant: type, action }],
    }));
    return id;
  },
  removeToast: (id) =>
    set((state) => ({
      toasts: state.toasts.filter((toast) => toast.id !== id),
    })),
}));
