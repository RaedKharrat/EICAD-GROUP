import styles from './PageLoading.module.css';

/** Loading state: a thin gold line, nothing else. */
export default function PageLoading() {
  return (
    <div className={styles.wrap} role="status" aria-label="Loading">
      <span className={styles.bar} />
    </div>
  );
}
