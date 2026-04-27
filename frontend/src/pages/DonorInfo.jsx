import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import {
  Container,
  Typography,
  Grid,
  Paper,
  Box,
  Stepper,
  Step,
  StepLabel,
  StepContent,
  Button,
  Card,
  CardContent,
  List,
  ListItem,
  ListItemIcon,
  ListItemText,
  Accordion,
  AccordionSummary,
  AccordionDetails,
  Chip,
  Alert
} from '@mui/material';
import Timeline from '@mui/lab/Timeline';
import TimelineItem from '@mui/lab/TimelineItem';
import TimelineSeparator from '@mui/lab/TimelineSeparator';
import TimelineConnector from '@mui/lab/TimelineConnector';
import TimelineContent from '@mui/lab/TimelineContent';
import TimelineDot from '@mui/lab/TimelineDot';
import TimelineOppositeContent from '@mui/lab/TimelineOppositeContent';
import {
  CheckCircle,
  Warning,
  Info,
  Help,
  Bloodtype,
  Favorite,
  Schedule,
  LocationOn,
  Phone,
  Email,
  ExpandMore,
  Check,
  Close,
  AccessTime,
  Restaurant,
  Hotel,
  SportsEsports,
  SmokingRooms,
  LocalDrink,
  FitnessCenter,
  School,
  Celebration
} from '@mui/icons-material';
import { styled } from '@mui/material/styles';

const StyledTimelineDot = styled(TimelineDot)(({ theme, color }) => ({
  backgroundColor: color || theme.palette.primary.main,
  padding: theme.spacing(1)
}));

const DonorInfo = () => {
  const [activeStep, setActiveStep] = useState(0);

  const steps = [
    {
      label: 'Pendaftaran',
      description: 'Daftar sebagai pendonor melalui website atau aplikasi DarahKita',
      icon: <CheckCircle />,
      details: [
        'Kunjungi website darahkita.id',
        'Klik tombol "Daftar"',
        'Isi formulir pendaftaran',
        'Verifikasi data melalui email',
        'Lengkapi profil donor'
      ]
    },
    {
      label: 'Cek Kesehatan',
      description: 'Pastikan Anda memenuhi syarat kesehatan untuk donor darah',
      icon: <Favorite />,
      details: [
        'Usia 17-60 tahun',
        'Berat badan minimal 45kg',
        'Tekanan darah normal (sistole 100-170, diastole 70-100)',
        'Hemoglobin minimal 12,5 g/dL',
        'Tidak dalam keadaan sakit'
      ]
    },
    {
      label: 'Jadwalkan Donor',
      description: 'Pilih jadwal dan lokasi donor yang sesuai',
      icon: <Schedule />,
      details: [
        'Pilih UDD PMI terdekat',
        'Tentukan tanggal dan jam',
        'Dapatkan reminder jadwal',
        'Konfirmasi kehadiran H-1'
      ]
    },
    {
      label: 'Proses Donor',
      description: 'Ikuti prosedur donor darah yang aman dan nyaman',
      icon: <Bloodtype />,
      details: [
        'Registrasi ulang di lokasi',
        'Pemeriksaan kesehatan singkat',
        'Proses donor (10-15 menit)',
        'Istirahat dan konsumsi makanan ringan',
        'Dapatkan souvenir donor'
      ]
    }
  ];

  const requirements = {
    yes: [
      'Sehat jasmani dan rohani',
      'Usia 17-60 tahun',
      'Berat badan ≥ 45 kg',
      'Tekanan darah normal',
      'Hemoglobin ≥ 12,5 g/dL',
      'Interval donor minimal 3 bulan',
      'Tidur cukup (minimal 4 jam)',
      'Makan sebelum donor'
    ],
    no: [
      'Penyakit jantung',
      'Tekanan darah tinggi tidak terkontrol',
      'Diabetes dengan komplikasi',
      'Hepatitis B/C',
      'HIV/AIDS',
      'Kanker',
      'Epilepsi',
      'Dalam masa kehamilan',
      'Menyusui eksklusif',
      'Demam/flu'
    ]
  };

  const faqs = [
    {
      question: 'Berapa lama proses donor darah?',
      answer: 'Proses donor darah biasanya memakan waktu sekitar 30-45 menit secara keseluruhan, termasuk registrasi, pemeriksaan kesehatan, proses donor (10-15 menit), dan istirahat setelah donor.'
    },
    {
      question: 'Apakah donor darah sakit?',
      answer: 'Rasa sakit saat donor darah umumnya ringan, seperti saat diambil sampel darah. Jarum yang digunakan berukuran kecil dan ditusukkan sekali saja.'
    },
    {
      question: 'Berapa banyak darah yang diambil?',
      answer: 'Jumlah darah yang diambil sekitar 350-450 ml, tergantung berat badan pendonor. Jumlah ini aman dan tidak mengganggu kesehatan.'
    },
    {
      question: 'Kapan saya bisa donor lagi?',
      answer: 'Interval minimal donor darah adalah 3 bulan untuk laki-laki dan 4 bulan untuk perempuan.'
    },
    {
      question: 'Apa yang harus dilakukan setelah donor?',
      answer: 'Setelah donor, istirahat 10-15 menit, makan makanan ringan yang disediakan, perbanyak minum air putih, dan hindari aktivitas berat selama 24 jam.'
    }
  ];

  const benefits = [
    {
      icon: <Favorite />,
      title: 'Menyehatkan Jantung',
      description: 'Donor darah rutin dapat menurunkan kekentalan darah dan mengurangi risiko penyakit jantung'
    },
    {
      icon: <Bloodtype />,
      title: 'Produksi Sel Darah Baru',
      description: 'Tubuh akan memproduksi sel darah baru untuk menggantikan yang hilang'
    },
    {
      icon: <Check />,
      title: 'Deteksi Dini Penyakit',
      description: 'Setiap donor, Anda mendapatkan pemeriksaan kesehatan gratis'
    },
    {
      icon: <Celebration />,
      title: 'Kepuasan Batin',
      description: 'Menyelamatkan nyawa orang lain memberikan kebahagiaan tersendiri'
    }
  ];

  const tips = [
    {
      icon: <Restaurant />,
      title: 'Makan Sehat',
      tips: 'Konsumsi makanan bergizi 3-4 jam sebelum donor, hindari makanan berlemak'
    },
    {
      icon: <LocalDrink />,
      title: 'Minum Air Putih',
      tips: 'Perbanyak minum air putih minimal 8 gelas sehari sebelum donor'
    },
    {
      icon: <Hotel />,
      title: 'Istirahat Cukup',
      tips: 'Tidur minimal 7-8 jam malam sebelum donor'
    },
    {
      icon: <FitnessCenter />,
      title: 'Olahraga Ringan',
      tips: 'Hindari olahraga berat 24 jam sebelum dan sesudah donor'
    },
    {
      icon: <SmokingRooms />,
      title: 'Hindari Rokok',
      tips: 'Jangan merokok 2 jam sebelum dan sesudah donor'
    },
    {
      icon: <SportsEsports />,
      title: 'Hindari Alkohol',
      tips: 'Tidak mengonsumsi alkohol 24 jam sebelum donor'
    }
  ];

  return (
    <Container maxWidth="lg" sx={{ py: 4 }}>
      {/* Header */}
      <Box sx={{ mb: 6, textAlign: 'center' }}>
        <Typography variant="h2" gutterBottom sx={{ fontWeight: 700 }}>
          Info <Box component="span" sx={{ color: 'primary.main' }}>Donor Darah</Box>
        </Typography>
        <Typography variant="h5" color="text.secondary" paragraph>
          Panduan lengkap dan informasi penting seputar donor darah
        </Typography>
      </Box>

      {/* Quick Stats */}
      <Grid container spacing={3} sx={{ mb: 6 }}>
        <Grid item xs={12} md={4}>
          <Paper 
            sx={{ 
              p: 3, 
              textAlign: 'center',
              bgcolor: 'primary.50',
              borderBottom: '4px solid',
              borderColor: 'primary.main'
            }}
          >
            <Bloodtype sx={{ fontSize: 50, color: 'primary.main', mb: 1 }} />
            <Typography variant="h4" sx={{ fontWeight: 700 }}>
              10-15 Menit
            </Typography>
            <Typography variant="body1" color="text.secondary">
              Waktu Proses Donor
            </Typography>
          </Paper>
        </Grid>
        <Grid item xs={12} md={4}>
          <Paper 
            sx={{ 
              p: 3, 
              textAlign: 'center',
              bgcolor: 'success.50',
              borderBottom: '4px solid',
              borderColor: 'success.main'
            }}
          >
            <Favorite sx={{ fontSize: 50, color: 'success.main', mb: 1 }} />
            <Typography variant="h4" sx={{ fontWeight: 700 }}>
              350-450 ml
            </Typography>
            <Typography variant="body1" color="text.secondary">
              Darah yang Diambil
            </Typography>
          </Paper>
        </Grid>
        <Grid item xs={12} md={4}>
          <Paper 
            sx={{ 
              p: 3, 
              textAlign: 'center',
              bgcolor: 'info.50',
              borderBottom: '4px solid',
              borderColor: 'info.main'
            }}
          >
            <Schedule sx={{ fontSize: 50, color: 'info.main', mb: 1 }} />
            <Typography variant="h4" sx={{ fontWeight: 700 }}>
              3-4 Bulan
            </Typography>
            <Typography variant="body1" color="text.secondary">
              Interval Donor
            </Typography>
          </Paper>
        </Grid>
      </Grid>

      {/* Steps Timeline */}
      <Paper elevation={3} sx={{ p: 4, mb: 6 }}>
        <Typography variant="h4" gutterBottom sx={{ fontWeight: 600, mb: 4 }}>
          Langkah-Langkah <Box component="span" sx={{ color: 'primary.main' }}>Donor Darah</Box>
        </Typography>
        
        <Timeline position="alternate">
          {steps.map((step, index) => (
            <TimelineItem key={index}>
              <TimelineOppositeContent color="text.secondary">
                <Typography variant="body2">Langkah {index + 1}</Typography>
              </TimelineOppositeContent>
              <TimelineSeparator>
                <StyledTimelineDot>
                  {step.icon}
                </StyledTimelineDot>
                {index < steps.length - 1 && <TimelineConnector />}
              </TimelineSeparator>
              <TimelineContent>
                <Paper elevation={2} sx={{ p: 2 }}>
                  <Typography variant="h6" gutterBottom>
                    {step.label}
                  </Typography>
                  <Typography variant="body2" color="text.secondary" paragraph>
                    {step.description}
                  </Typography>
                  <List dense>
                    {step.details.map((detail, idx) => (
                      <ListItem key={idx}>
                        <ListItemIcon>
                          <CheckCircle color="success" fontSize="small" />
                        </ListItemIcon>
                        <ListItemText primary={detail} />
                      </ListItem>
                    ))}
                  </List>
                </Paper>
              </TimelineContent>
            </TimelineItem>
          ))}
        </Timeline>
      </Paper>

      {/* Requirements */}
      <Grid container spacing={4} sx={{ mb: 6 }}>
        <Grid item xs={12} md={6}>
          <Paper elevation={3} sx={{ p: 4, height: '100%', bgcolor: 'success.50' }}>
            <Typography variant="h5" gutterBottom sx={{ fontWeight: 600, color: 'success.main' }}>
              <Check sx={{ mr: 1 }} />
              Syarat Donor Darah
            </Typography>
            <List>
              {requirements.yes.map((req, index) => (
                <ListItem key={index}>
                  <ListItemIcon>
                    <CheckCircle color="success" />
                  </ListItemIcon>
                  <ListItemText primary={req} />
                </ListItem>
              ))}
            </List>
          </Paper>
        </Grid>
        <Grid item xs={12} md={6}>
          <Paper elevation={3} sx={{ p: 4, height: '100%', bgcolor: 'error.50' }}>
            <Typography variant="h5" gutterBottom sx={{ fontWeight: 600, color: 'error.main' }}>
              <Warning sx={{ mr: 1 }} />
              Tidak Bisa Donor Jika
            </Typography>
            <List>
              {requirements.no.map((req, index) => (
                <ListItem key={index}>
                  <ListItemIcon>
                    <Close color="error" />
                  </ListItemIcon>
                  <ListItemText primary={req} />
                </ListItem>
              ))}
            </List>
          </Paper>
        </Grid>
      </Grid>

      {/* Benefits */}
      <Box sx={{ mb: 6 }}>
        <Typography variant="h4" gutterBottom sx={{ fontWeight: 600, textAlign: 'center', mb: 4 }}>
          Manfaat <Box component="span" sx={{ color: 'primary.main' }}>Donor Darah</Box>
        </Typography>
        <Grid container spacing={3}>
          {benefits.map((benefit, index) => (
            <Grid item xs={12} sm={6} md={3} key={index}>
              <Card sx={{ height: '100%', textAlign: 'center', p: 2 }}>
                <CardContent>
                  <Box sx={{ color: 'primary.main', mb: 2 }}>
                    {benefit.icon}
                  </Box>
                  <Typography variant="h6" gutterBottom>
                    {benefit.title}
                  </Typography>
                  <Typography variant="body2" color="text.secondary">
                    {benefit.description}
                  </Typography>
                </CardContent>
              </Card>
            </Grid>
          ))}
        </Grid>
      </Box>

      {/* Tips */}
      <Paper elevation={3} sx={{ p: 4, mb: 6, bgcolor: 'info.50' }}>
        <Typography variant="h4" gutterBottom sx={{ fontWeight: 600, textAlign: 'center', mb: 4 }}>
          Tips <Box component="span" sx={{ color: 'info.main' }}>Sebelum & Sesudah Donor</Box>
        </Typography>
        <Grid container spacing={3}>
          {tips.map((tip, index) => (
            <Grid item xs={12} sm={6} md={4} key={index}>
              <Box sx={{ display: 'flex', gap: 2 }}>
                <Box sx={{ color: 'info.main' }}>
                  {tip.icon}
                </Box>
                <Box>
                  <Typography variant="subtitle1" sx={{ fontWeight: 600 }}>
                    {tip.title}
                  </Typography>
                  <Typography variant="body2" color="text.secondary">
                    {tip.tips}
                  </Typography>
                </Box>
              </Box>
            </Grid>
          ))}
        </Grid>
      </Paper>

      {/* FAQ Accordion */}
      <Paper elevation={3} sx={{ p: 4, mb: 6 }}>
        <Typography variant="h4" gutterBottom sx={{ fontWeight: 600, textAlign: 'center', mb: 4 }}>
          Pertanyaan <Box component="span" sx={{ color: 'primary.main' }}>Umum (FAQ)</Box>
        </Typography>
        {faqs.map((faq, index) => (
          <Accordion key={index} sx={{ mb: 1 }}>
            <AccordionSummary expandIcon={<ExpandMore />}>
              <Typography variant="subtitle1" sx={{ fontWeight: 600 }}>
                {faq.question}
              </Typography>
            </AccordionSummary>
            <AccordionDetails>
              <Typography variant="body2" color="text.secondary">
                {faq.answer}
              </Typography>
            </AccordionDetails>
          </Accordion>
        ))}
      </Paper>

      {/* Emergency Contact */}
      <Alert 
        severity="error" 
        sx={{ 
          p: 3,
          '& .MuiAlert-message': { width: '100%' }
        }}
      >
        <Grid container spacing={2} alignItems="center">
          <Grid item xs={12} md={8}>
            <Typography variant="h6" gutterBottom>
              Dalam Keadaan Darurat?
            </Typography>
            <Typography variant="body1">
              Hubungi UGD terdekat atau PMI pusat untuk bantuan segera
            </Typography>
          </Grid>
          <Grid item xs={12} md={4}>
            <Box sx={{ display: 'flex', gap: 2, justifyContent: 'flex-end' }}>
              <Button 
                variant="contained" 
                color="error" 
                size="large"
                startIcon={<Phone />}
                href="tel:0217992325"
              >
                021-7992325
              </Button>
              <Button 
                variant="outlined" 
                color="error" 
                size="large"
                startIcon={<LocationOn />}
                component={Link}
                to="/contact"
              >
                Cari Lokasi
              </Button>
            </Box>
          </Grid>
        </Grid>
      </Alert>
    </Container>
  );
};

export default DonorInfo;