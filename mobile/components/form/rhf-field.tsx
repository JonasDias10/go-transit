import { useState } from "react"
import { Controller, RegisterOptions, useFormContext } from "react-hook-form"
import { View } from "react-native"
import { HelperText, TextInput, TextInputProps } from "react-native-paper"

type Props = TextInputProps & {
  name: string
  label: string
  rules?: RegisterOptions
  secureTextEntry?: boolean
  helperText?: string
  icon?: string
  type?: "numeric" | "default"
}

export const RHFField: React.FC<Props> = ({
  name,
  label,
  secureTextEntry = false,
  helperText,
  icon,
  type = "default",
  ...others
}) => {
  const { control } = useFormContext()

  const [showPassword, setShowPassword] = useState(!secureTextEntry)

  const isNumber = type === "numeric"

  const togglePasswordVisibility = () => {
    setShowPassword((prevState) => !prevState)
  }

  const handleValueChange = (value: string) => {
    if (isNumber) {
      const numericValue = value.replace(/[^0-9.-]/g, "")
      return numericValue
    }
    return value
  }

  return (
    <Controller
      control={control}
      name={name}
      render={({ field: { onChange, onBlur, value }, fieldState: { error } }) => (
        <>
          <View style={{ flexDirection: "row", alignItems: "center" }}>
            <TextInput
              {...others}
              label={label}
              mode="outlined"
              value={isNumber && value === 0 ? "" : String(value)}
              onChangeText={(text) => onChange(handleValueChange(text))}
              onBlur={onBlur}
              autoCapitalize="none"
              secureTextEntry={!showPassword}
              keyboardType={type}
              error={!!error}
              style={[{ flex: 1 }, others.style]}
              outlineStyle={[{ borderRadius: 10 }, others.outlineStyle]}
              left={icon ? <TextInput.Icon icon={icon} /> : null}
              right={
                secureTextEntry ? (
                  <TextInput.Icon icon={showPassword ? "eye" : "eye-off"} onPress={togglePasswordVisibility} />
                ) : null
              }
            />
          </View>

          {(error?.message || helperText) && (
            <HelperText type="error" style={{ fontSize: 14 }}>
              {error?.message || helperText}
            </HelperText>
          )}
        </>
      )}
    />
  )
}
