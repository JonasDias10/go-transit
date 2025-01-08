import React, { useState } from "react";
import { Control, Controller, RegisterOptions } from "react-hook-form";
import { View } from "react-native";
import { HelperText, TextInput } from "react-native-paper";

type CustomFormFieldProps = {
  control: Control<any>;
  name: string;
  label: string;
  rules?: RegisterOptions;
  secureTextEntry?: boolean;
  error?: string;
  icon?: string;
  type?: "numeric" | "default";
};

export const CustomFormField: React.FC<CustomFormFieldProps> = ({
  control,
  name,
  label,
  rules = {},
  secureTextEntry = false,
  icon,
  error = "",
  type = "default",
}) => {
  const [showPassword, setShowPassword] = useState(!secureTextEntry);

  const isNumber = type === "numeric";

  const togglePasswordVisibility = () => {
    setShowPassword((prevState) => !prevState);
  };

  const handleValueChange = (value: string) => {
    if (isNumber) {
      const numericValue = value.replace(/[^0-9.-]/g, "");
      return numericValue;
    }
    return value;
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
              value={String(value)}
              onChangeText={(text) => onChange(handleValueChange(text))}
              onBlur={onBlur}
              autoCapitalize="none"
              secureTextEntry={!showPassword}
              keyboardType={type}
              error={!!error}
              style={{ flex: 1, marginBottom: 10 }}
              outlineStyle={{ borderRadius: 10 }}
              left={icon ? <TextInput.Icon icon={icon} /> : null}
              right={
                secureTextEntry ? (
                  <TextInput.Icon icon={showPassword ? "eye" : "eye-off"} onPress={togglePasswordVisibility} />
                ) : null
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
