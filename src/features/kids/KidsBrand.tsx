import Link from "next/link";
import { Icono } from "@/components/Identidad";
import styles from "./kids-brand.module.css";

export default function KidsBrand() {
  return <Link href="/" className={styles.brand} aria-label="DentaIA Kids, inicio">
    <span className={styles.mark}><Icono nombre="diente" size={21} /></span>
    <span>DentaIA</span>
    <span className={styles.kids}>Kids</span>
  </Link>;
}
