import React from "react";
import { Button, Dialog, DialogProps, Portal } from "react-native-paper";

type Action = {
  label: string;
  isLoading?: boolean;
  onPress: VoidFunction;
  mode?: "text" | "contained" | "outlined";
};

type Props = {
  visible: boolean;
  onDismiss: VoidFunction;
  title?: string;
  content?: React.ReactNode;
  actions?: Action[];
  style?: DialogProps["style"];
};

export function CustomDialog({
  visible,
  onDismiss,
  title = "Title",
  content = "Content",
  actions = [],
  style = {},
}: Props) {
  return (
    <Portal>
      <Dialog visible={visible} onDismiss={onDismiss} style={style}>
        {title && <Dialog.Title>{title}</Dialog.Title>}

        {content && <Dialog.Content>{content}</Dialog.Content>}

        <Dialog.Actions>
          {actions.map((action, index) => (
            <Button
              key={index}
              onPress={action.onPress}
              mode={action.mode || "text"}
              loading={action.isLoading}
              disabled={action.isLoading}
              style={{ borderRadius: 10, paddingHorizontal: 10 }}
            >
              {action.label}
            </Button>
          ))}
        </Dialog.Actions>
      </Dialog>
    </Portal>
  );
}
