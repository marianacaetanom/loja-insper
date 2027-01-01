import { Input } from "../ui/Input";

export function NameFields({ firstName, lastName }) {
  return (
    <div className="grid gap-4 sm:grid-cols-2">
      <Input
        label="Nome"
        name="firstName"
        autoComplete="given-name"
        defaultValue={firstName}
        required
        pattern="[^@]*[^@\s][^@]*"
      />
      <Input
        label="Sobrenome"
        name="lastName"
        autoComplete="family-name"
        defaultValue={lastName}
        required
        pattern="[^@]*[^@\s][^@]*"
      />
    </div>
  );
}
