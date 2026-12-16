"use client";

import { Alert, Button, Stack, Text } from "@mantine/core";

interface QueryErrorAlertProps {
  title: string;
  message: string;
  onRetry?: () => void;
}

export function QueryErrorAlert({
  title,
  message,
  onRetry,
}: QueryErrorAlertProps) {
  return (
    <Alert color="red" variant="light" title={title} role="alert">
      <Stack gap="sm">
        <Text>{message}</Text>
        {onRetry ? (
          <Button variant="default" w="fit-content" onClick={onRetry}>
            Try again
          </Button>
        ) : null}
      </Stack>
    </Alert>
  );
}
