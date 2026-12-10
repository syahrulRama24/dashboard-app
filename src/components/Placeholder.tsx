interface Props {
  judul: string;
  isi: string;
  tahap: string;
}

export default function Placeholder({ judul, isi, tahap }: Props) {
  return (
    <section className="placeholder">
      <h2>{judul}</h2>
      <p>{isi}</p>
      <p className="muted">Halaman ini dibangun di Tahap {tahap}.</p>
    </section>
  );
}
