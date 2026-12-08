import { Alert, Platform } from "react-native"

// Alert.alert does nothing in a browser, so on the web we use window.confirm instead.
export const confirmDialog = (title: string, message: string, onConfirm: () => void, opts?: { confirmText?: string; destructive?: boolean; onCancel?: () => void }) => {
  if (Platform.OS === "web") {
    if (window.confirm(`${title}\n\n${message}`)) onConfirm()
    else opts?.onCancel?.()
    return
  }
  Alert.alert(title, message, [
    { text: "Cancel", style: "cancel", onPress: opts?.onCancel },
    { text: opts?.confirmText ?? "OK", style: opts?.destructive ? "destructive" : "default", onPress: onConfirm }
  ], { cancelable: true, onDismiss: opts?.onCancel })
}
