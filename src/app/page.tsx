import Link from 'next/link';
import {
  FileText,
  UserCheck,
  CheckCircle2,
  Download,
  BookOpen,
  Building2,
  ShieldCheck,
  ArrowRight,
  GraduationCap,
  Clock,
  HelpCircle,
  Phone,
  Mail,
  MapPin,
  ExternalLink,
} from 'lucide-react';
import { prisma } from '@/lib/prisma';

export const dynamic = 'force-dynamic';

export default async function LandingPage() {
  const studyPrograms = await prisma.studyProgram.findMany({
    orderBy: { code: 'asc' },
  });

  const institution = await prisma.institution.findFirst();

  return (
    <div className="min-h-screen bg-white text-slate-800 flex flex-col selection:bg-blue-100 selection:text-blue-900">
      {/* NAVBAR */}
      <header className="sticky top-0 z-50 bg-white/90 backdrop-blur-md border-b border-slate-100 shadow-sm">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-20 flex items-center justify-between">
          <div className="flex items-center gap-3">
            {institution?.logoUrl ? (
              <img
                src={institution.logoUrl}
                alt="Logo Kampus"
                className="w-11 h-11 object-contain"
              />
            ) : (
              <div className="w-11 h-11 rounded-xl bg-blue-600 flex items-center justify-center text-white shadow-md shadow-blue-500/20 font-black tracking-wider text-sm">
                SKPI
              </div>
            )}
            <div>
              <div className="font-extrabold text-lg text-slate-900 leading-tight">
                SISTEM SKPI
              </div>
              <div className="text-xs font-semibold text-blue-700 tracking-wide">
                {institution?.name || 'POLITEKNIK PGRI BANTEN'}
              </div>
            </div>
          </div>

          <nav className="hidden md:flex items-center gap-8 text-sm font-semibold text-slate-600">
            <a href="#tentang" className="hover:text-blue-600 transition">Tentang SKPI</a>
            <a href="#prodi" className="hover:text-blue-600 transition">Program Studi</a>
            <a href="#alur" className="hover:text-blue-600 transition">Alur Pengajuan</a>
            <a href="#persyaratan" className="hover:text-blue-600 transition">Persyaratan</a>
            <a href="#faq" className="hover:text-blue-600 transition">FAQ</a>
          </nav>

          <div className="flex items-center gap-3">
            <Link
              href="/login"
              className="text-sm font-semibold text-slate-700 hover:text-blue-600 px-3 py-2 transition"
            >
              Masuk
            </Link>
            <Link
              href="/register"
              className="text-sm font-semibold bg-blue-600 hover:bg-blue-700 text-white px-4 py-2.5 rounded-xl shadow-md shadow-blue-600/20 transition active:scale-95"
            >
              Daftar Mahasiswa
            </Link>
          </div>
        </div>
      </header>

      {/* HERO SECTION */}
      <section className="relative overflow-hidden bg-gradient-to-b from-blue-50/60 via-white to-white py-20 lg:py-28">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid lg:grid-cols-12 gap-12 items-center">
            <div className="lg:col-span-7 space-y-6">
              <div className="inline-flex items-center gap-2 bg-blue-100/80 text-blue-800 px-4 py-1.5 rounded-full text-xs font-bold tracking-wide">
                <ShieldCheck className="w-4 h-4 text-blue-600" />
                Penerbitan Dokumen Resmi & Otomatis Berbasis KKNI
              </div>

              <h1 className="text-4xl sm:text-5xl lg:text-6xl font-black text-slate-950 tracking-tight leading-[1.15]">
                Surat Keterangan <br />
                <span className="text-transparent bg-clip-text bg-gradient-to-r from-blue-700 to-indigo-600">
                  Pendamping Ijazah
                </span>
              </h1>

              <p className="text-lg text-slate-600 max-w-2xl leading-relaxed">
                Platform resmi Politeknik PGRI Banten untuk pencatatan rekam jejak akademik, capaian pembelajaran, sertifikasi keahlian, dan prestasi mahasiswa. Buat akun, isi data, dan unduh dokumen SKPI Anda secara instan.
              </p>

              <div className="flex flex-wrap items-center gap-4 pt-2">
                <Link
                  href="/register"
                  className="inline-flex items-center gap-2.5 bg-blue-600 hover:bg-blue-700 text-white text-base font-semibold px-6 py-3.5 rounded-xl shadow-lg shadow-blue-600/25 transition active:scale-95"
                >
                  <UserCheck className="w-5 h-5" />
                  Daftar Mahasiswa Baru
                  <ArrowRight className="w-4 h-4" />
                </Link>

                <Link
                  href="/login"
                  className="inline-flex items-center gap-2 bg-white hover:bg-slate-50 text-slate-800 text-base font-semibold px-6 py-3.5 rounded-xl border border-slate-200 shadow-sm transition"
                >
                  Masuk ke Akun
                </Link>
              </div>

              {/* Highlight Metrics */}
              <div className="grid grid-cols-3 gap-6 pt-6 border-t border-slate-200/80">
                <div>
                  <div className="text-2xl font-black text-blue-900">6 Prodi</div>
                  <div className="text-xs font-medium text-slate-500">Terakreditasi Baik Sekali</div>
                </div>
                <div>
                  <div className="text-2xl font-black text-blue-900">100% Instan</div>
                  <div className="text-xs font-medium text-slate-500">Download Tanpa Antri</div>
                </div>
                <div>
                  <div className="text-2xl font-black text-blue-900">Resmi KKNI</div>
                  <div className="text-xs font-medium text-slate-500">Standar Kemendikbud</div>
                </div>
              </div>
            </div>

            {/* Hero Graphic Card */}
            <div className="lg:col-span-5 relative">
              <div className="bg-gradient-to-tr from-blue-600 to-indigo-700 rounded-3xl p-6 text-white shadow-2xl relative overflow-hidden">
                <div className="absolute -right-12 -top-12 w-48 h-48 bg-white/10 rounded-full blur-2xl"></div>
                <div className="flex items-center justify-between pb-6 border-b border-white/20">
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 bg-white/20 backdrop-blur rounded-lg flex items-center justify-center font-bold">
                      <GraduationCap className="w-6 h-6 text-white" />
                    </div>
                    <div>
                      <h3 className="font-bold text-sm">Dokumen SKPI A4</h3>
                      <p className="text-xs text-blue-100">Format Resmi Politeknik</p>
                    </div>
                  </div>
                  <span className="text-[10px] bg-emerald-500 text-white font-bold px-2.5 py-1 rounded-full uppercase tracking-wider">
                    Siap Cetak
                  </span>
                </div>

                <div className="py-6 space-y-4 text-xs">
                  <div className="bg-white/10 p-3 rounded-xl backdrop-blur flex items-center justify-between">
                    <span className="text-blue-100">Pemegang SKPI</span>
                    <span className="font-semibold">Mahasiswa Terdaftar</span>
                  </div>
                  <div className="bg-white/10 p-3 rounded-xl backdrop-blur flex items-center justify-between">
                    <span className="text-blue-100">Capaian Pembelajaran</span>
                    <span className="font-semibold">Sesuai Kurikulum Prodi</span>
                  </div>
                  <div className="bg-white/10 p-3 rounded-xl backdrop-blur flex items-center justify-between">
                    <span className="text-blue-100">Sertifikasi & Magang</span>
                    <span className="font-semibold">Multi-Entri Bukti Sah</span>
                  </div>
                </div>

                <div className="pt-2 text-center">
                  <div className="inline-flex items-center gap-2 text-xs font-medium text-blue-100">
                    <CheckCircle2 className="w-4 h-4 text-emerald-300" />
                    Langsung aktif setelah submit tanpa approval
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* SECTION TENTANG SKPI */}
      <section id="tentang" className="py-20 bg-slate-50 border-y border-slate-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="max-w-3xl mx-auto text-center space-y-4 mb-16">
            <h2 className="text-3xl font-bold text-slate-900 tracking-tight">
              Apa itu Surat Keterangan Pendamping Ijazah (SKPI)?
            </h2>
            <p className="text-base text-slate-600 leading-relaxed">
              SKPI atau <em>Diploma Supplement</em> adalah dokumen resmi yang memuat rekam jejak prestasi, kemampuan kerja, penguasaan pengetahuan, serta kualifikasi lulusan perguruan tinggi sesuai Kerangka Kualifikasi Nasional Indonesia (KKNI).
            </p>
          </div>

          <div className="grid md:grid-cols-3 gap-8">
            <div className="bg-white p-8 rounded-2xl border border-slate-200 shadow-sm hover:shadow-md transition">
              <div className="w-12 h-12 bg-blue-100 rounded-xl flex items-center justify-center text-blue-600 mb-6">
                <BookOpen className="w-6 h-6" />
              </div>
              <h3 className="text-lg font-bold text-slate-900 mb-2">Menggambarkan Kompetensi</h3>
              <p className="text-sm text-slate-600 leading-relaxed">
                Menjelaskan secara terperinci capaian pembelajaran dan kompetensi kerja yang dikuasai selama menempuh pendidikan vokasi.
              </p>
            </div>

            <div className="bg-white p-8 rounded-2xl border border-slate-200 shadow-sm hover:shadow-md transition">
              <div className="w-12 h-12 bg-emerald-100 rounded-xl flex items-center justify-center text-emerald-600 mb-6">
                <ShieldCheck className="w-6 h-6" />
              </div>
              <h3 className="text-lg font-bold text-slate-900 mb-2">Standar Internasional</h3>
              <p className="text-sm text-slate-600 leading-relaxed">
                Diakui oleh dunia industri nasional maupun internasional untuk mempermudah verifikasi kualifikasi lulusan saat melamar kerja.
              </p>
            </div>

            <div className="bg-white p-8 rounded-2xl border border-slate-200 shadow-sm hover:shadow-md transition">
              <div className="w-12 h-12 bg-amber-100 rounded-xl flex items-center justify-center text-amber-600 mb-6">
                <Download className="w-6 h-6" />
              </div>
              <h3 className="text-lg font-bold text-slate-900 mb-2">Penerbitan Digital Otomatis</h3>
              <p className="text-sm text-slate-600 leading-relaxed">
                Sistem menghasilkan dokumen PDF A4 lengkap 3 halaman secara instan begitu mahasiswa menekan tombol submit pengajuan.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* SECTION 6 PROGRAM STUDI */}
      <section id="prodi" className="py-20 bg-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="max-w-3xl mx-auto text-center space-y-4 mb-16">
            <span className="text-xs font-bold uppercase tracking-wider text-blue-600 bg-blue-50 px-3 py-1 rounded-full">
              Pilihan Program Keahlian
            </span>
            <h2 className="text-3xl font-bold text-slate-900 tracking-tight">
              Mendukung 6 Program Studi Unggulan
            </h2>
            <p className="text-base text-slate-600">
              Setiap program studi memiliki Capaian Pembelajaran (CP), jenjang, kurikulum, dan template SKPI khusus yang telah disesuaikan.
            </p>
          </div>

          <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {studyPrograms.map((prodi) => (
              <div
                key={prodi.id}
                className="group p-6 rounded-2xl border border-slate-200 hover:border-blue-400 bg-white hover:bg-blue-50/20 transition-all duration-200 shadow-sm hover:shadow-md flex flex-col justify-between"
              >
                <div>
                  <div className="flex items-center justify-between mb-4">
                    <span className="font-mono text-xs font-bold bg-slate-100 text-slate-700 px-2.5 py-1 rounded-md">
                      {prodi.code}
                    </span>
                    <span className="text-xs font-semibold text-blue-700 bg-blue-50 px-2.5 py-1 rounded-full">
                      {prodi.level}
                    </span>
                  </div>
                  <h3 className="text-lg font-bold text-slate-900 group-hover:text-blue-700 transition">
                    {prodi.name}
                  </h3>
                  <p className="text-xs text-slate-500 mt-1">
                    Gelar: <span className="font-semibold text-slate-700">{prodi.degreeAbbr} ({prodi.degreeTitle})</span>
                  </p>
                  <p className="text-xs text-slate-600 mt-3 line-clamp-2">
                    Peminatan: {prodi.specialization || prodi.name}
                  </p>
                </div>

                <div className="pt-6 mt-6 border-t border-slate-100 flex items-center justify-between text-xs font-semibold text-blue-600">
                  <span>KKNI: {prodi.levelKkni}</span>
                  <span className="flex items-center gap-1 group-hover:translate-x-1 transition">
                    Terdaftar &rarr;
                  </span>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* SECTION ALUR PENGAJUAN */}
      <section id="alur" className="py-20 bg-slate-50 border-t border-slate-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="max-w-3xl mx-auto text-center space-y-4 mb-16">
            <h2 className="text-3xl font-bold text-slate-900 tracking-tight">
              Alur Pengajuan Cepat & Terstruktur
            </h2>
            <p className="text-base text-slate-600">
              Proses dirancang mudah dan transparan. Tidak ada hambatan approval admin yang memperlambat penerbitan dokumen Anda.
            </p>
          </div>

          <div className="grid md:grid-cols-4 gap-6 relative">
            <div className="bg-white p-6 rounded-2xl border border-slate-200 relative">
              <div className="w-10 h-10 rounded-xl bg-blue-600 text-white font-black flex items-center justify-center mb-4">
                1
              </div>
              <h3 className="text-base font-bold text-slate-900 mb-2">Registrasi Mandiri</h3>
              <p className="text-xs text-slate-600 leading-relaxed">
                Isi data diri dan NIM Anda pada form pendaftaran. Akun Anda langsung aktif seketika tanpa approval admin.
              </p>
            </div>

            <div className="bg-white p-6 rounded-2xl border border-slate-200 relative">
              <div className="w-10 h-10 rounded-xl bg-blue-600 text-white font-black flex items-center justify-center mb-4">
                2
              </div>
              <h3 className="text-base font-bold text-slate-900 mb-2">Login & Mulai Draft</h3>
              <p className="text-xs text-slate-600 leading-relaxed">
                Masuk ke dashboard mahasiswa menggunakan NIM/Email dan password Anda. Anda dapat menyimpan draft kapan pun.
              </p>
            </div>

            <div className="bg-white p-6 rounded-2xl border border-slate-200 relative">
              <div className="w-10 h-10 rounded-xl bg-blue-600 text-white font-black flex items-center justify-center mb-4">
                3
              </div>
              <h3 className="text-base font-bold text-slate-900 mb-2">Lengkapi Data SKPI</h3>
              <p className="text-xs text-slate-600 leading-relaxed">
                Isi form wizard bertahap: prestasi, organisasi, sertifikat keahlian, magang/PKL, proyek akhir, dan unggah berkas bukti.
              </p>
            </div>

            <div className="bg-white p-6 rounded-2xl border border-slate-200 relative">
              <div className="w-10 h-10 rounded-xl bg-emerald-600 text-white font-black flex items-center justify-center mb-4">
                4
              </div>
              <h3 className="text-base font-bold text-slate-900 mb-2">Submit & Unduh PDF</h3>
              <p className="text-xs text-slate-600 leading-relaxed">
                Setujui pernyataan kebenaran data, klik submit, dan dokumen SKPI resmi Anda langsung dapat dicetak atau diunduh PDF!
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* SECTION PERSYARATAN BERKAS */}
      <section id="persyaratan" className="py-20 bg-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="max-w-3xl mx-auto text-center space-y-4 mb-16">
            <h2 className="text-3xl font-bold text-slate-900 tracking-tight">
              Persyaratan Dokumen Pendukung
            </h2>
            <p className="text-base text-slate-600">
              Siapkan berkas-berkas berikut dalam format digital (PDF/JPG/PNG, maksimal 5MB per berkas):
            </p>
          </div>

          <div className="max-w-4xl mx-auto grid sm:grid-cols-2 gap-4">
            <div className="flex items-start gap-3 p-4 rounded-xl bg-slate-50 border border-slate-200">
              <CheckCircle2 className="w-5 h-5 text-emerald-600 flex-shrink-0 mt-0.5" />
              <div>
                <h4 className="text-sm font-bold text-slate-900">Sertifikat Kompetensi / Keahlian</h4>
                <p className="text-xs text-slate-600 mt-1">Sertifikat pelatihan, sertifikasi BNSP, atau keahlian profesional yang relevan.</p>
              </div>
            </div>

            <div className="flex items-start gap-3 p-4 rounded-xl bg-slate-50 border border-slate-200">
              <CheckCircle2 className="w-5 h-5 text-emerald-600 flex-shrink-0 mt-0.5" />
              <div>
                <h4 className="text-sm font-bold text-slate-900">Surat Keterangan Magang / PKL</h4>
                <p className="text-xs text-slate-600 mt-1">Bukti kerja praktik atau magang industri dari perusahaan terkait.</p>
              </div>
            </div>

            <div className="flex items-start gap-3 p-4 rounded-xl bg-slate-50 border border-slate-200">
              <CheckCircle2 className="w-5 h-5 text-emerald-600 flex-shrink-0 mt-0.5" />
              <div>
                <h4 className="text-sm font-bold text-slate-900">Piagam Prestasi & Penghargaan</h4>
                <p className="text-xs text-slate-600 mt-1">Bukti kejuaraan akademik, kompetisi ilmiah, seni, atau olahraga.</p>
              </div>
            </div>

            <div className="flex items-start gap-3 p-4 rounded-xl bg-slate-50 border border-slate-200">
              <CheckCircle2 className="w-5 h-5 text-emerald-600 flex-shrink-0 mt-0.5" />
              <div>
                <h4 className="text-sm font-bold text-slate-900">Surat Keputusan / Bukti Organisasi</h4>
                <p className="text-xs text-slate-600 mt-1">SK kepengurusan himpunan mahasiswa, BEM, atau organisasi resmi lainnya.</p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* SECTION FAQ */}
      <section id="faq" className="py-20 bg-slate-50 border-t border-slate-200">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center space-y-4 mb-16">
            <h2 className="text-3xl font-bold text-slate-900 tracking-tight">
              Pertanyaan yang Sering Diajukan (FAQ)
            </h2>
            <p className="text-base text-slate-600">
              Informasi penting seputar penggunaan aplikasi Sistem SKPI.
            </p>
          </div>

          <div className="space-y-4">
            <div className="bg-white p-6 rounded-2xl border border-slate-200">
              <h4 className="font-bold text-slate-900 text-base mb-2">
                Apakah saya harus menunggu persetujuan admin untuk mengunduh PDF SKPI?
              </h4>
              <p className="text-sm text-slate-600 leading-relaxed">
                Tidak perlu. Sistem SKPI menerapkan kebijakan penerbitan langsung setelah Anda menyetujui pernyataan kebenaran data dan menekan tombol kirim pengajuan.
              </p>
            </div>

            <div className="bg-white p-6 rounded-2xl border border-slate-200">
              <h4 className="font-bold text-slate-900 text-base mb-2">
                Apakah saya bisa menyimpan pengisian sementara dan melanjutkannya nanti?
              </h4>
              <p className="text-sm text-slate-600 leading-relaxed">
                Ya! Tersedia tombol &quot;Simpan Draft&quot; di setiap tahapan wizard. Anda dapat keluar dan masuk kembali kapan saja untuk melanjutkan pengisian data Anda.
              </p>
            </div>

            <div className="bg-white p-6 rounded-2xl border border-slate-200">
              <h4 className="font-bold text-slate-900 text-base mb-2">
                Bagaimana jika saya belum memiliki data prestasi atau sertifikat keahlian?
              </h4>
              <p className="text-sm text-slate-600 leading-relaxed">
                Bagian prestasi, organisasi, atau sertifikat bersifat opsional jika Anda memang belum memilikinya. Anda dapat membiarkannya kosong dan melanjutkan ke langkah berikutnya.
              </p>
            </div>

            <div className="bg-white p-6 rounded-2xl border border-slate-200">
              <h4 className="font-bold text-slate-900 text-base mb-2">
                Bagaimana Admin mengakses sistem?
              </h4>
              <p className="text-sm text-slate-600 leading-relaxed">
                Admin dapat memilih tab &quot;Login Admin&quot; pada halaman login atau mengakses portal admin untuk memantau statistik, mengelola program studi, dan mencetak ulang berkas arsip.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* FOOTER */}
      <footer className="bg-slate-950 text-slate-400 py-16 border-t border-slate-800">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid md:grid-cols-4 gap-10">
            <div className="space-y-4 md:col-span-2">
              <div className="flex items-center gap-3">
                <div className="w-9 h-9 rounded-lg bg-blue-600 flex items-center justify-center text-white font-black text-sm">
                  SKPI
                </div>
                <div>
                  <div className="font-bold text-white text-base">SISTEM SKPI</div>
                  <div className="text-xs text-blue-400 font-semibold">{institution?.name || 'POLITEKNIK PGRI BANTEN'}</div>
                </div>
              </div>
              <p className="text-xs text-slate-400 max-w-md leading-relaxed">
                Aplikasi Pengelolaan Surat Keterangan Pendamping Ijazah resmi Politeknik PGRI Banten sesuai standar KKNI dan Peraturan Menteri Pendidikan dan Kebudayaan Republik Indonesia.
              </p>
              <div className="text-xs text-slate-500">
                SK Pendirian: <span className="text-slate-300 font-mono">{institution?.skPendirian || '143/D/0/2003'}</span>
              </div>
            </div>

            <div className="space-y-3">
              <h4 className="text-sm font-bold text-white uppercase tracking-wider">Akses Portal</h4>
              <ul className="space-y-2 text-xs">
                <li><Link href="/register" className="hover:text-white transition">Registrasi Mahasiswa</Link></li>
                <li><Link href="/login" className="hover:text-white transition">Login Mahasiswa</Link></li>
                <li><Link href="/login?role=admin" className="hover:text-white transition">Login Administrator</Link></li>
                <li><Link href="#tentang" className="hover:text-white transition">Panduan Pengisian</Link></li>
              </ul>
            </div>

            <div className="space-y-3">
              <h4 className="text-sm font-bold text-white uppercase tracking-wider">Kontak Resmi</h4>
              <ul className="space-y-2.5 text-xs">
                <li className="flex items-start gap-2">
                  <MapPin className="w-4 h-4 text-blue-400 flex-shrink-0 mt-0.5" />
                  <span>{institution?.address || 'Cilegon Business Square, Banten 42423'}</span>
                </li>
                <li className="flex items-center gap-2">
                  <Phone className="w-4 h-4 text-blue-400 flex-shrink-0" />
                  <span>{institution?.phone || '(0254) 8493568'}</span>
                </li>
                <li className="flex items-center gap-2">
                  <Mail className="w-4 h-4 text-blue-400 flex-shrink-0" />
                  <span>{institution?.email || 'educ@politeknikpgribanten.ac.id'}</span>
                </li>
              </ul>
            </div>
          </div>

          <div className="pt-12 mt-12 border-t border-slate-800 text-center text-xs text-slate-500 flex flex-col sm:flex-row items-center justify-between gap-4">
            <p>&copy; {new Date().getFullYear()} {institution?.name || 'Politeknik PGRI Banten'}. Seluruh Hak Cipta Dilindungi.</p>
            <div className="flex gap-6">
              <span>Kebijakan Privasi</span>
              <span>Syarat & Ketentuan</span>
            </div>
          </div>
        </div>
      </footer>
    </div>
  );
}
