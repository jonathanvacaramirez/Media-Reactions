import { useEffect, useState } from "react";
import BaseModal from "../baseModal";
import { View, Text, TouchableOpacity, StyleSheet, Switch } from "react-native";

import * as Notifications from "expo-notifications";

interface notificationsModalProps {
  visible: boolean;
  onClose: () => void;
}

export async function allowsNotificationsAsync() {
  const settings = await Notifications.getPermissionsAsync();
  return (
    settings.granted ||
    settings.ios?.status === Notifications.IosAuthorizationStatus.PROVISIONAL
  );
}

const handleRequestingPermissions = async () => {
  return Notifications.requestPermissionsAsync({
    ios: {
      allowAlert: true,
      allowBadge: true,
      allowSound: true,
    } /*Check if this will work for android */,
  });
};

interface notificationsSliderProps {
  allowed: boolean | null;
}

function NotificationSlider(props: notificationsSliderProps) {
  return (
    <>
      {props.allowed === null ? (
        <View>
          <Text>Checking permission</Text>
        </View>
      ) : (
        <View>
          <Text>
            Current setting is{" "}
            {props.allowed ? "notifications on" : "notifications off"}
          </Text>

          <Switch
            trackColor={{ false: "#767577", true: "#81b0ff" }}
            thumbColor={props.allowed ? "#f5dd4b" : "#f4f3f4"}
            ios_backgroundColor="#3e3e3e"
            value={props.allowed}
          />
        </View>
      )}
    </>
  );

  /* listen to slider change update state and update currentPermissions*/
}

interface notificationsFooterProps {
  onCancel: () => void;
}

function NotificationsFooter(props: notificationsFooterProps) {
  return (
    <TouchableOpacity
      style={[styles.modalButton, styles.cancelButton]}
      onPress={props.onCancel}
    >
      <Text style={styles.cancelButtonText}>Cancel</Text>
    </TouchableOpacity>
  );
}

export default function NotificationsModal(props: notificationsModalProps) {
  const title = "Notifications Settings";
  const scrollable = false;
  const [allowed, setAllowed] = useState<boolean | null>(null);
  useEffect(() => {
    allowsNotificationsAsync()
      .then((isAllowed) => setAllowed(isAllowed))
      .catch((error) =>
        console.error("Could not read notification permission", error),
      );
  }, []);
  return (
    <BaseModal
      visible={props.visible}
      onClose={props.onClose}
      title={title}
      scrollable={scrollable}
      children={<NotificationSlider allowed={allowed} />}
      footer={<NotificationsFooter onCancel={props.onClose} />}
    />
  );
}

const styles = StyleSheet.create({
  modalButton: {
    flex: 1,
    padding: 16,
    borderRadius: 12,
    alignItems: "center",
  },
  cancelButton: {
    backgroundColor: "#f5f5f5",
  },
  cancelButtonText: {
    color: "#000",
    fontSize: 16,
    fontWeight: "600",
  },
});
