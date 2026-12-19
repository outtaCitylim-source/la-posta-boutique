// Guide — the in-app staff handbook (P0): the two-tap rule, payment
// honesty, closeout, and what is out of scope. Text only; nothing here
// invents shop policy — anything Dana has not written says so.
import React from 'react';
import { Text, View } from 'react-native';
import { s, type } from '../theme';
import { ScrollScreen } from '../components/ui';

const SECTIONS: { title: string; lines: string[] }[] = [
  {
    title: 'The register',
    lines: [
      'Cash = paid on the spot. Give change from the drawer.',
      'Check = pending until it clears. Always enter the check number.',
      'Card terminal = recorded only. Never mark a terminal sale as paid.',
      'Every sale gets a receipt number (LP-xxxx) — show it to the customer.',
      'Tapping twice never charges twice: every sale carries an idempotency key.',
    ],
  },
  {
    title: 'Reservations & orders',
    lines: [
      'A reserve holds the item; the customer pays on pickup.',
      'Mark an order ready when it is bagged, picked up when it leaves.',
      'Cancelling an order puts the stock back automatically.',
    ],
  },
  {
    title: 'Rewards',
    lines: [
      'Phone signup 5% · phone + email 10% · share 20%.',
      'Customers earn $5 per $100 spent ($10 per $100 for VIP).',
      'Look a customer up by phone at the register before ringing.',
    ],
  },
  {
    title: 'Closeout',
    lines: [
      'Count the cash drawer at the end of the day and compare to the closeout.',
      'Tax collected is set aside — it is not profit.',
      'Voided sales are excluded from the closeout and restore stock.',
    ],
  },
  {
    title: 'Out of scope for P0',
    lines: [
      'No offline card acceptance — cards are blocked offline.',
      'No AI intake in this app; Dana approves every product draft.',
      'No full accounting — Books is operational reporting only.',
    ],
  },
];

export default function Guide() {
  return (
    <ScrollScreen>
      <Text style={[type.h1, { marginBottom: 12 }]}>Staff guide</Text>
      {SECTIONS.map((sec) => (
        <View key={sec.title} style={s.card}>
          <Text style={type.h2}>{sec.title}</Text>
          {sec.lines.map((line) => (
            <Text key={line} style={[type.bodySoft, { marginTop: 8 }]}>
              • {line}
            </Text>
          ))}
        </View>
      ))}
    </ScrollScreen>
  );
}
