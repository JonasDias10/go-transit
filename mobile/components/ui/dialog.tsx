import { Button, DialogProps, Portal, Text, Dialog as RPDialog } from "react-native-paper"

type Action = {
  label: string
  isLoading?: boolean
  onPress: VoidFunction
  mode?: "text" | "contained" | "outlined"
}

type Props = {
  visible: boolean
  onDismiss: VoidFunction
  title?: string
  content?: React.ReactNode
  actions?: Action[]
  style?: DialogProps["style"]
}

export function Dialog({ visible, onDismiss, title = "Title", content = "Content", actions = [], style = {} }: Props) {
  return (
    <Portal>
      <RPDialog visible={visible} onDismiss={onDismiss} style={style}>
        {title && <RPDialog.Title>{title}</RPDialog.Title>}

        {content && (
          <RPDialog.Content>
            {typeof content === "string" ? <Text variant="bodyMedium">{content}</Text> : content}
          </RPDialog.Content>
        )}

        <RPDialog.Actions>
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
        </RPDialog.Actions>
      </RPDialog>
    </Portal>
  )
}
