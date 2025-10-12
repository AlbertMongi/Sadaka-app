
import { Ionicons } from "@expo/vector-icons";
import * as ImagePicker from "expo-image-picker";
import { useState } from "react";
import {
    ScrollView,
    StyleSheet,
    Text,
    TouchableOpacity,
    View,
} from "react-native";

const GOLD = "#FF8C00";

const DocumentUploadScreen = () => {
  const [certificate, setCertificate] = useState(null);
  const [ownerID, setOwnerID] = useState(null);
  const [licenseOrVoter, setLicenseOrVoter] = useState(null);
  const [tinCertificate, setTinCertificate] = useState(null);

  const pickFile = async (setter) => {
    let result = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ImagePicker.MediaTypeOptions.All,
      allowsEditing: true,
      quality: 0.7,
    });

    if (!result.canceled) setter(result.assets[0]);
  };

  const handleSubmit = () => {
    if (!certificate || !ownerID || !licenseOrVoter || !tinCertificate) {
      alert("Please upload all required documents before submitting.");
      return;
    }
    // Handle submission logic here
    alert("Documents submitted successfully!");
  };

  const renderUploadBox = (label, file, setter) => (
    <View style={styles.inputWrapper}>
      <Text style={styles.label}>{label}</Text>
      <TouchableOpacity style={styles.uploadBox} onPress={() => pickFile(setter)}>
        {file ? (
          <Text style={styles.fileName}>{file.uri.split("/").pop()}</Text>
        ) : (
          <Ionicons name="cloud-upload-outline" size={30} color="#aaa" />
        )}
      </TouchableOpacity>
    </View>
  );

  return (
    <ScrollView contentContainerStyle={styles.container}>
      <Text style={styles.title}>Upload Required Documents</Text>

      {renderUploadBox("Copy of Certificate of Registration", certificate, setCertificate)}
      {renderUploadBox("Copy of Owner National ID", ownerID, setOwnerID)}
      {renderUploadBox("License or Voter ID", licenseOrVoter, setLicenseOrVoter)}
      {renderUploadBox("TIN Certificate", tinCertificate, setTinCertificate)}

      {/* Submit Button */}
      <TouchableOpacity style={styles.submitButton} onPress={handleSubmit}>
        <Text style={styles.submitButtonText}>Submit Documents</Text>
      </TouchableOpacity>
    </ScrollView>
  );
};

const styles = StyleSheet.create({
  container: { 
    padding: 20, 
    backgroundColor: "#fff", 
    flexGrow: 1,
    fontFamily: 'GothamRegular',
  },
  title: { 
    fontSize: 22, 
    fontWeight: "700", 
    textAlign: "center", 
    marginBottom: 20, 
    color: "#000", 
    fontFamily: 'GothamBold',
  },
  inputWrapper: { marginBottom: 15 },
  label: { 
    fontSize: 14, 
    marginBottom: 5, 
    fontWeight: "600", 
    fontFamily: 'GothamMedium',
  },
  uploadBox: {
    height: 60,
    borderWidth: 1,
    borderColor: "#ccc",
    borderRadius: 8,
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: "#fafafa",
    flexDirection: "row",
    paddingHorizontal: 10,
    fontFamily: 'GothamMedium',
  },
  fileName: { 
    fontSize: 14, 
    color: "#333", 
    fontFamily: 'GothamMedium',
  },
  submitButton: {
    backgroundColor: GOLD,
    paddingVertical: 15,
    borderRadius: 25,
    alignItems: "center",
    marginTop: 20,
  },
  submitButtonText: {
    color: "#fff",
    fontSize: 16,
    fontWeight: "600",
    fontFamily: 'GothamMedium',
  },
});

export default DocumentUploadScreen;
