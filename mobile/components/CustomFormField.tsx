import React, { useState } from "react";
import { Controller, Control, RegisterOptions } from "react-hook-form";
import { TextInput, HelperText } from "react-native-paper";
import { View } from "react-native";

type CustomFormFieldProps = {
  control: Control<any>;
  name: string;
  label: string;
  rules?: RegisterOptions;
  secureTextEntry?: boolean;
  error?: string;
  icon?: string;
};

export const CustomFormField: React.FC<CustomFormFieldProps> = ({
  control,
  name,
  label,
  rules = {},
  secureTextEntry = false,
  icon,
  error = "",
}) => {
  const [showPassword, setShowPassword] = useState(!secureTextEntry);

  const togglePasswordVisibility = () => {
    setShowPassword((prevState) => !prevState);
  };

  return (
    <Controller
      control={control}
      name={name}
      rules={rules}
      render={({ field: { onChange, onBlur, value } }) => (
        <>
          <View style={{ flexDirection: "row", alignItems: "center" }}>
            <TextInput
              label={label}
              mode="outlined"
              value={value}
              onChangeText={onChange}
              onBlur={onBlur}
              autoCapitalize="none"
              secureTextEntry={!showPassword}
              error={!!error}
              style={{ flex: 1, marginBottom: 10 }}
              outlineStyle={{ borderRadius: 10 }}
              left={icon ? <TextInput.Icon icon={icon} /> : <></>}
              right={
                secureTextEntry ? (
                  <TextInput.Icon icon={showPassword ? "eye" : "eye-off"} onPress={togglePasswordVisibility} />
                ) : (
                  <></>
                )
              }
            />
          </View>
          {error && (
            <HelperText type="error" style={{ fontSize: 14 }}>
              {error}
            </HelperText>
          )}
        </>
      )}
    />
  );
};
