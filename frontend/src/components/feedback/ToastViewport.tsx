"use client";

import { useEffect } from "react";
import {
  ActionIcon,
  Affix,
  Button,
  Group,
  Paper,
  Stack,
  Text,
  ThemeIcon,
} from "@mantine/core";
import { Icon } from "@/src/components/Icon";
import { TOAST_DURATION_MS, TOAST_MAX_VISIBLE } from "@/src/config/toast";
import {
  useToastStore,
  type Toast,
  type ToastVariant,
} from "@/src/store/useToastStore";

const VARIANT_CONFIG: Record<
  ToastVariant,
  {
    color: string;
    icon: "check" | "close" | "clock" | "sparkle";
    label: string;
  }
> = {
  success: { color: "teal", icon: "check", label: "Success" },
  error: { color: "red", icon: "close", label: "Error" },
  warning: { color: "yellow", icon: "clock", label: "Warning" },
  info: { color: "blue", icon: "sparkle", label: "Info" },
};

function ToastItem({
  toast,
  onDismiss,
}: {
  toast: Toast;
  onDismiss: (id: string) => void;
}) {
  const config = VARIANT_CONFIG[toast.variant];

  useEffect(() => {
    const timer = setTimeout(() => {
      onDismiss(toast.id);
    }, TOAST_DURATION_MS);

    return () => clearTimeout(timer);
  }, [toast.id, onDismiss]);

  return (
    <Paper
      shadow="md"
      radius="md"
      p="sm"
      withBorder
      role={toast.variant === "error" ? "alert" : "status"}
      aria-live={toast.variant === "error" ? "assertive" : "polite"}
      w={{ base: "calc(100vw - 32px)", sm: 380 }}
    >
      <Group gap="sm" align="flex-start" wrap="nowrap">
        <ThemeIcon
          color={config.color}
          variant="light"
          size="md"
          radius="xl"
          mt={2}
        >
          <Icon name={config.icon} size={14} />
        </ThemeIcon>

        <Stack gap={6} flex={1} miw={0}>
          <Text size="sm" fw={500} style={{ overflowWrap: "anywhere" }}>
            {toast.message}
          </Text>
          {toast.action ? (
            <Group gap="xs">
              <Button
                size="compact-xs"
                variant="subtle"
                color={config.color}
                onClick={() => {
                  toast.action?.onClick();
                  onDismiss(toast.id);
                }}
              >
                {toast.action.label}
              </Button>
            </Group>
          ) : null}
        </Stack>

        <ActionIcon
          variant="subtle"
          color="gray"
          size="sm"
          aria-label={`Dismiss ${config.label.toLowerCase()} message`}
          onClick={() => onDismiss(toast.id)}
        >
          <Icon name="close" size={14} />
        </ActionIcon>
      </Group>
    </Paper>
  );
}

export function ToastViewport() {
  const toasts = useToastStore((state) => state.toasts);
  const removeToast = useToastStore((state) => state.removeToast);

  const visibleToasts = toasts.slice(-TOAST_MAX_VISIBLE);

  if (visibleToasts.length === 0) {
    return null;
  }

  return (
    <Affix position={{ bottom: 20, right: 20 }} zIndex={1000}>
      <Stack gap="xs" align="flex-end">
        {visibleToasts.map((toast) => (
          <ToastItem key={toast.id} toast={toast} onDismiss={removeToast} />
        ))}
      </Stack>
    </Affix>
  );
}
