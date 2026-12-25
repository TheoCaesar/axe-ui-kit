import type { Payee } from "@nexa-ui/core";
import { PayeePicker } from "@nexa-ui/react";
import { useState } from "react";
import { PAYEES } from "../finance-data";

const maya: Payee = { id: "maya", name: "Maya Okafor", number: "FR1420041010050500013M02606" };

export default function Add() {
  const [payees, setPayees] = useState(PAYEES);
  const [to, setTo] = useState<string | null>(null);
  const add = () => {
    if (!payees.includes(maya)) setPayees([...payees, maya]);
    setTo(maya.id);
  };
  return <PayeePicker payees={payees} value={to} onValueChange={setTo} onAdd={add} />;
}
