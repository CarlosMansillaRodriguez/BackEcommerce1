import * as React from 'react';
import { Html, Body, Container, Heading, Text, Button, Section } from '@react-email/components';

interface WelcomeEmailProps {
  username: string;
  verificationLink: string;
}

export const WelcomeEmail = ({ username, verificationLink }: WelcomeEmailProps) => (
  <Html>
    <Body style={{ backgroundColor: '#f4f4f7', margin: 0, padding: 0 }}>
      <Section style={{ maxWidth: '600px', margin: '0 auto', padding: '20px', backgroundColor: '#ffffff', borderRadius: '8px', boxShadow: '0 0 10px rgba(0,0,0,0.05)' }}>
        <Heading style={{ color: '#1a202c', fontSize: '24px', fontWeight: 'bold', textAlign: 'center', marginBottom: '20px' }}>
          ¡Bienvenido a Mi App, {username}!
        </Heading>
        <Text style={{ color: '#4a5568', fontSize: '16px', lineHeight: '1.5', marginBottom: '20px', textAlign: 'center' }}>
          Gracias por registrarte. Haz clic en el botón de abajo para verificar tu cuenta y empezar a disfrutar de todas nuestras funcionalidades.
        </Text>
        <Button
          href={verificationLink}
          style={{
            display: 'block',
            backgroundColor: '#4CAF50',
            color: '#ffffff',
            textDecoration: 'none',
            textAlign: 'center',
            padding: '12px 24px',
            borderRadius: '6px',
            fontWeight: 'bold',
            margin: '0 auto',
          }}
        >
          Verificar Cuenta
        </Button>
        <Text style={{ color: '#a0aec0', fontSize: '12px', marginTop: '20px', textAlign: 'center' }}>
          Si no creaste esta cuenta, ignora este correo.
        </Text>
      </Section>
    </Body>
  </Html>
);
