import { useState } from "react";
import BaseModal from "../baseModal";
import { TextInput, TouchableOpacity, Text } from "react-native";
import { StyleSheet } from "react-native";
import { useAuth } from "@/context/AuthContext";

interface EditProfileFormProps {
  fullname: string;
  username: string;
  bio: string;
  setFullname: (value: string) => void;
  setUsername: (value: string) => void;
  setBio: (value: string) => void;
}

function EditProfileForm(props: EditProfileFormProps) {
  return (
    <>
      <TextInput
        style={styles.nameInput}
        placeholder="Full Name"
        placeholderTextColor="#998"
        value={props.fullname}
        onChangeText={props.setFullname}
        multiline
        maxLength={50}
        textAlignVertical="top"
      />
      <TextInput
        style={styles.nameInput}
        placeholder="Username"
        placeholderTextColor="#998"
        value={props.username}
        onChangeText={props.setUsername}
        multiline
        maxLength={50}
        textAlignVertical="top"
      />
      <TextInput
        style={styles.bioInput}
        placeholder="Bio"
        placeholderTextColor="#998"
        value={props.bio}
        onChangeText={props.setBio}
        multiline
        maxLength={200}
        textAlignVertical="top"
      />
    </>
  );
}

interface EditProfileFooterProps {
  onCancel: () => void;
  onUpdate: () => Promise<void>;
  isUpdating: boolean;
}

function EditProfileFooter(props: EditProfileFooterProps) {
  return (
    <>
      <TouchableOpacity
        style={[styles.modalButton, styles.cancelButton]}
        onPress={props.onCancel}
      >
        <Text style={styles.cancelButtonText}>Cancel</Text>
      </TouchableOpacity>
      <TouchableOpacity
        style={[styles.modalButton, styles.updateButton]}
        onPress={props.onUpdate}
        //disabled={isUploading}
      >
        <Text style={styles.updateButtonText}>Update</Text>
      </TouchableOpacity>
    </>
  );
}

interface EditProfileModalProps {
  visible: boolean;
  onClose: () => void;
}

export default function EditProfileModal(props: EditProfileModalProps) {
  const [fullname, setFullname] = useState("");
  const [username, setUsername] = useState("");
  const [bio, setBio] = useState("");
  const [isUpdating, setIsUpdating] = useState(false);

  const title = "Edit Profile";
  const scrollable = true;

  const { user, updateUser } = useAuth();
  const handleProfileEdit = async () => {
    const newUserInfo = {
      name: user?.name,
      username: user?.username,
      bio: user?.bio,
    };

    if (fullname != "") {
      newUserInfo.name = fullname;
    }

    if (username != "") {
      newUserInfo.username = username;
    }
    if (bio != "") {
      newUserInfo.bio = bio;
    }

    await updateUser(newUserInfo);

    setFullname("");
    setUsername("");
    setBio("");
    props.onClose();
  };

  return (
    <BaseModal
      visible={props.visible}
      onClose={props.onClose}
      title={title}
      scrollable={scrollable}
      children={
        <EditProfileForm
          fullname={fullname}
          username={username}
          bio={bio}
          setFullname={setFullname}
          setUsername={setUsername}
          setBio={setBio}
        />
      }
      footer={
        <EditProfileFooter
          onCancel={props.onClose}
          onUpdate={handleProfileEdit}
          isUpdating={isUpdating}
        />
      }
    />
  );
}

const styles = StyleSheet.create({
  nameInput: {
    width: "100%",
    minHeight: 40,
    maxHeight: 80,
    backgroundColor: "#f5f5f5",
    borderRadius: 12,
    padding: 12,
    fontSize: 16,
    marginBottom: 24,
    borderWidth: 1,
    borderColor: "#e0e0e0",
    color: "#000",
  },
  bioInput: {
    width: "100%",
    minHeight: 80,
    maxHeight: 120,
    backgroundColor: "#f5f5f5",
    borderRadius: 12,
    padding: 12,
    fontSize: 16,
    marginBottom: 24,
    borderWidth: 1,
    borderColor: "#e0e0e0",
    color: "#000",
  },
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
  updateButton: {
    backgroundColor: "#000",
  },
  updateButtonText: {
    color: "#fff",
    fontSize: 16,
    fontWeight: "600",
  },
});
