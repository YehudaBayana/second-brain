"use client";

import { useEffect, useState } from "react";
import {
  Badge,
  Button,
  Container,
  FileInput,
  Group,
  Image,
  Paper,
  Stack,
  Stepper,
  Tabs,
  Text,
  Textarea,
} from "@mantine/core";

interface FlashcardData {
  frontText: string;
  frontImage: File | null;
  backText: string;
  backImage: File | null;
}

export function FlashcardUploadForm() {
  const [activeStep, setActiveStep] = useState(0);
  const [activeTab, setActiveTab] = useState<string | null>("front");
  const [isFlipped, setIsFlipped] = useState(false);
  const [cardData, setCardData] = useState<FlashcardData>({
    frontText: "",
    frontImage: null,
    backText: "",
    backImage: null,
  });
  const [frontImageUrl, setFrontImageUrl] = useState<string | null>(null);
  const [backImageUrl, setBackImageUrl] = useState<string | null>(null);

  useEffect(
    () => () => {
      if (frontImageUrl) URL.revokeObjectURL(frontImageUrl);
    },
    [frontImageUrl],
  );

  useEffect(
    () => () => {
      if (backImageUrl) URL.revokeObjectURL(backImageUrl);
    },
    [backImageUrl],
  );

  const handleFrontImageChange = (file: File | null) => {
    setCardData((previous) => ({ ...previous, frontImage: file }));
    setFrontImageUrl(file ? URL.createObjectURL(file) : null);
  };

  const handleBackImageChange = (file: File | null) => {
    setCardData((previous) => ({ ...previous, backImage: file }));
    setBackImageUrl(file ? URL.createObjectURL(file) : null);
  };

  const isFormValid =
    (cardData.frontText.trim() !== "" || cardData.frontImage !== null) &&
    (cardData.backText.trim() !== "" || cardData.backImage !== null);

  const handleSubmit = () => {
    console.log("Uploaded Flashcard:", cardData);
    alert("Flashcard submitted!");
  };

  return (
    <Container size="sm" py="xl">
      <Stepper
        active={activeStep}
        onStepClick={setActiveStep}
        allowNextStepsSelect={isFormValid}
      >
        <Stepper.Step label="Step 1" description="Create flashcard">
          <Paper withBorder shadow="sm" p="lg" mt="md" radius="md">
            <Tabs value={activeTab} onChange={setActiveTab}>
              <Tabs.List grow mb="md">
                <Tabs.Tab value="front">Front Side</Tabs.Tab>
                <Tabs.Tab value="back">Back Side</Tabs.Tab>
              </Tabs.List>
              <Tabs.Panel value="front">
                <Stack gap="md">
                  <Textarea
                    label="Front Text (Question or Term)"
                    placeholder="Write what goes on the front..."
                    minRows={4}
                    value={cardData.frontText}
                    onChange={(event) =>
                      setCardData((previous) => ({
                        ...previous,
                        frontText: event.currentTarget.value,
                      }))
                    }
                  />
                  <FileInput
                    label="Front Image (Optional)"
                    placeholder="Choose an image file"
                    accept="image/*"
                    clearable
                    value={cardData.frontImage}
                    onChange={handleFrontImageChange}
                  />
                </Stack>
              </Tabs.Panel>
              <Tabs.Panel value="back">
                <Stack gap="md">
                  <Textarea
                    label="Back Text (Answer or Definition)"
                    placeholder="Write what goes on the back..."
                    minRows={4}
                    value={cardData.backText}
                    onChange={(event) =>
                      setCardData((previous) => ({
                        ...previous,
                        backText: event.currentTarget.value,
                      }))
                    }
                  />
                  <FileInput
                    label="Back Image (Optional)"
                    placeholder="Choose an image file"
                    accept="image/*"
                    clearable
                    value={cardData.backImage}
                    onChange={handleBackImageChange}
                  />
                </Stack>
              </Tabs.Panel>
            </Tabs>
            <Group justify="flex-end" mt="xl">
              <Button
                onClick={() => {
                  setIsFlipped(false);
                  setActiveStep(1);
                }}
                disabled={!isFormValid}
              >
                Next: Preview Card
              </Button>
            </Group>
          </Paper>
        </Stepper.Step>
        <Stepper.Step label="Step 2" description="Preview & upload">
          <Stack mt="md" gap="md">
            <Paper
              withBorder
              shadow="md"
              p="xl"
              radius="md"
              onClick={() => setIsFlipped((flipped) => !flipped)}
              style={{ minHeight: 280, cursor: "pointer" }}
            >
              <Group justify="space-between">
                <Badge color={isFlipped ? "green" : "blue"} variant="light">
                  {isFlipped ? "Back Side" : "Front Side"}
                </Badge>
                <Text size="xs" c="dimmed">
                  Click card to flip
                </Text>
              </Group>
              <Stack align="center" justify="center" my="xl" gap="md">
                {!isFlipped ? (
                  <>
                    {frontImageUrl ? (
                      <Image
                        src={frontImageUrl}
                        alt="Front preview"
                        mah={160}
                        w="auto"
                        fit="contain"
                      />
                    ) : null}
                    <Text size="lg" fw={500} ta="center">
                      {cardData.frontText || "No front text provided"}
                    </Text>
                  </>
                ) : (
                  <>
                    {backImageUrl ? (
                      <Image
                        src={backImageUrl}
                        alt="Back preview"
                        mah={160}
                        w="auto"
                        fit="contain"
                      />
                    ) : null}
                    <Text size="lg" fw={500} ta="center">
                      {cardData.backText || "No back text provided"}
                    </Text>
                  </>
                )}
              </Stack>
            </Paper>
            <Group justify="space-between">
              <Button variant="default" onClick={() => setActiveStep(0)}>
                Back to Edit
              </Button>
              <Group>
                <Button
                  variant="light"
                  onClick={() => setIsFlipped((flipped) => !flipped)}
                >
                  Flip Card
                </Button>
                <Button color="green" onClick={handleSubmit}>
                  Confirm & Upload
                </Button>
              </Group>
            </Group>
          </Stack>
        </Stepper.Step>
      </Stepper>
    </Container>
  );
}
