package com.ali.jihaz;

import java.io.ByteArrayInputStream;
import java.io.ByteArrayOutputStream;
import java.math.BigInteger;
import java.security.GeneralSecurityException;
import java.security.KeyFactory;
import java.security.KeyPair;
import java.security.KeyPairGenerator;
import java.security.KeyStore;
import java.security.PrivateKey;
import java.security.SecureRandom;
import java.security.Signature;
import java.security.cert.CertificateFactory;
import java.security.cert.X509Certificate;
import java.security.spec.PKCS8EncodedKeySpec;

/** This phone's identity for Google TV: an RSA key and a self-signed certificate, made on first use. */
final class Cert {
    final PrivateKey key;
    final X509Certificate cert;

    private Cert(PrivateKey k, X509Certificate c) { key = k; cert = c; }

    static Cert create() throws Exception {
        KeyPairGenerator g = KeyPairGenerator.getInstance("RSA");
        g.initialize(2048);
        KeyPair kp = g.generateKeyPair();
        byte[] alg = seq(hex("06092a864886f70d01010b"), hex("0500"));                 // sha256WithRSA
        byte[] name = seq(tlv(0x31, seq(hex("0603550403"), tlv(0x0c, "Jihaz".getBytes("UTF-8")))));
        byte[] valid = seq(tlv(0x17, "200101000000Z".getBytes("US-ASCII")), tlv(0x17, "491231235959Z".getBytes("US-ASCII")));
        byte[] tbs = seq(tlv(0xa0, hex("020102")), tlv(0x02, new BigInteger(63, new SecureRandom()).add(BigInteger.ONE).toByteArray()),
                alg, name, valid, name, kp.getPublic().getEncoded());
        Signature s = Signature.getInstance("SHA256withRSA");
        s.initSign(kp.getPrivate());
        s.update(tbs);
        return new Cert(kp.getPrivate(), parse(seq(tbs, alg, tlv(0x03, cat(new byte[1], s.sign())))));
    }

    static Cert load(byte[] pkcs8, byte[] der) throws GeneralSecurityException {
        return new Cert(KeyFactory.getInstance("RSA").generatePrivate(new PKCS8EncodedKeySpec(pkcs8)), parse(der));
    }

    KeyStore store() throws Exception {
        KeyStore ks = KeyStore.getInstance("PKCS12");
        ks.load(null, null);
        ks.setKeyEntry("jihaz", key, new char[0], new java.security.cert.Certificate[] {cert});
        return ks;
    }

    private static X509Certificate parse(byte[] der) throws GeneralSecurityException {
        return (X509Certificate) CertificateFactory.getInstance("X.509").generateCertificate(new ByteArrayInputStream(der));
    }

    static byte[] hex(String h) {
        byte[] b = new byte[h.length() / 2];
        for (int i = 0; i < b.length; i++) b[i] = (byte) Integer.parseInt(h.substring(2 * i, 2 * i + 2), 16);
        return b;
    }

    static byte[] cat(byte[]... p) {
        ByteArrayOutputStream o = new ByteArrayOutputStream();
        for (byte[] b : p) o.write(b, 0, b.length);
        return o.toByteArray();
    }

    private static byte[] seq(byte[]... p) { return tlv(0x30, cat(p)); }

    private static byte[] tlv(int tag, byte[] v) {
        int n = v.length;
        byte[] h = n < 128 ? new byte[] {(byte) tag, (byte) n}
                : n < 256 ? new byte[] {(byte) tag, (byte) 0x81, (byte) n}
                : new byte[] {(byte) tag, (byte) 0x82, (byte) (n >> 8), (byte) n};
        return cat(h, v);
    }
}
