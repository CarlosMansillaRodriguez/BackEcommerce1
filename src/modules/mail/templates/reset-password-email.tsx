// src/emails/ResetPasswordEmail.tsx
import * as React from 'react';
import { Html, Head, Body, Container, Text, Section } from '@react-email/components';

interface ResetPasswordEmailProps {
  name: string;
  code: string; // Ej: '123456'
}

export const ResetPasswordEmail = ({ name, code }: ResetPasswordEmailProps) => {
  const codeDigits = code.split('');

  return (
    <Html>
      <Head />
      <Body
        style={{
          fontFamily: 'Arial, sans-serif',
          backgroundColor: '#f7f7f7',
          padding: '20px',
        }}
      >
        <Container
          style={{
            backgroundColor: '#ffffff',
            padding: '20px',
            borderRadius: '8px',
            maxWidth: '500px',
            margin: '0 auto',
          }}
        >
          <Text style={{ fontSize: '18px', fontWeight: 'bold', marginBottom: '10px' }}>
            Hola {name},
          </Text>
          <Text style={{ fontSize: '16px', marginBottom: '20px' }}>
            Has solicitado restablecer tu contraseña. Usa este código:
          </Text>

          {/* Código en cuadritos */}
          <Section style={{ textAlign: 'center', marginBottom: '20px' }}>
            {codeDigits.map((digit, i) => (
              <span
                key={i}
                style={{
                  display: 'inline-block',
                  width: '40px',
                  height: '50px',
                  lineHeight: '50px',
                  textAlign: 'center',
                  fontSize: '24px',
                  fontWeight: 'bold',
                  border: '2px solid #2563EB',
                  borderRadius: '6px',
                  margin: '0 5px',
                }}
              >
                {digit}
              </span>
            ))}
          </Section>
          <Text style={{ fontSize: '14px', color: '#555', marginBottom: '10px' }}>
            Este código expirará en 15 minutos.
          </Text>
          <Text style={{ fontSize: '14px', color: '#555' }}>
            Si no solicitaste este cambio, ignora este correo.
          </Text>
        </Container>
      </Body>
    </Html>
  );
};
