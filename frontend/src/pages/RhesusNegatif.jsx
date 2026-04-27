import React, { useState } from 'react';
import {
  Grid,
  Alert,
  AlertTitle,
  Accordion,
  AccordionDetails,
  AccordionSummary,
  Avatar,
  Box,
  Button,
  Card,
  CardContent,
  Chip,
  Container,
  Divider,
  FormControl,
  InputLabel,
  List,
  ListItem,
  ListItemIcon,
  ListItemText,
  Paper,
  Select,
  Step,
  StepContent,
  StepLabel,
  Stepper,
  TextField,
  Typography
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
  Email,
  ExpandMore,
  Facebook,
  Group,
  LocationOn,
  MedicalServices,
  People,
  VolunteerActivism,
  WhatsApp,
  Instagram,
  EmojiPeople
} from '@mui/icons-material';
import { styled } from '@mui/material/styles';

const StyledTimelineDot = styled(TimelineDot)(({ theme }) => ({
  backgroundColor: theme.palette.primary.main,
  padding: theme.spacing(1)
}));

const RhesusNegatif = () => {
  const [joinDialog, setJoinDialog] = useState(false);
  const [formData, setFormData] = useState({
    name: '',
    phone: '',
    email: '',
    bloodType: '',
    city: ''
  });

  const stats = {
    members: 15420,
    cities: 45,
    provinces: 28,
    emergencyCalls: 342,
    successRate: 98
  };

  const testimonials = [
    {
      name: 'Dr. Sarah Wijaya',
      role: 'Dokter Spesialis',
      content: 'Komunitas ini sangat membantu pasien rhesus negatif yang membutuhkan transfusi darurat.',
      avatar: 'S',
      city: 'Jakarta'
    },
    {
      name: 'Budi Santoso',
      role: 'Anggota Komunitas',
      content: 'Berkat komunitas ini, nyawa istri saya terselamatkan saat membutuhkan darah rhesus negatif.',
      avatar: 'B',
      city: 'Surabaya'
    },
    {
      name: 'dr. Ahmad Fauzi',
      role: 'Koordinator Medis',
      content: 'Solidaritas antar anggota luar biasa. Response time rata-rata hanya 30 menit.',
      avatar: 'A',
      city: 'Bandung'
    }
  ];

  const faqs = [
    {
      question: 'Apa itu rhesus negatif?',
      answer: 'Rhesus negatif adalah golongan darah yang tidak memiliki antigen RhD. Pemilik rhesus negatif hanya bisa menerima darah dari sesama rhesus negatif.'
    },
    {
      question: 'Seberapa langka rhesus negatif di Indonesia?',
      answer: 'Di Indonesia, populasi dengan rhesus negatif hanya sekitar 1-3% dari total penduduk, menjadikannya cukup langka.'
    },
    {
      question: 'Bagaimana cara bergabung dengan komunitas?',
      answer: 'Anda dapat bergabung melalui formulir pendaftaran, atau menghubungi kontak yang tersedia. Setelah verifikasi, Anda akan masuk ke grup khusus.'
    },
    {
      question: 'Apakah ada biaya untuk bergabung?',
      answer: 'Tidak ada biaya sama sekali. Komunitas ini murni bergerak di bidang sosial kemanusiaan (non-profit).'
    },
    {
      question: 'Bagaimana sistem emergency response?',
      answer: 'Saat ada permintaan darurat, notifikasi akan dikirim ke semua anggota di area tersebut melalui WhatsApp dan SMS.'
    }
  ];

  const emergencyContacts = [
    { name: 'Jakarta', contact: '081234567890', coordinator: 'Budi' },
    { name: 'Surabaya', contact: '081234567891', coordinator: 'Siti' },
    { name: 'Bandung', contact: '081234567892', coordinator: 'Ahmad' },
    { name: 'Medan', contact: '081234567893', coordinator: 'Johan' },
    { name: 'Makassar', contact: '081234567894', coordinator: 'Andi' }
  ];

  return (
    <Container maxWidth="lg" sx={{ py: 4 }}>
      {/* Hero Section */}
      <Paper 
        elevation={3} 
        sx={{ 
          p: { xs: 4, md: 8 }, 
          mb: 4,
          background: 'linear-gradient(135deg, #c62828 0%, #b71c1c 100%)',
          color: 'white',
          borderRadius: 2,
          position: 'relative',
          overflow: 'hidden'
        }}
      >
        <Box sx={{ position: 'relative', zIndex: 1 }}>
          <Grid container spacing={4} alignItems="center">
            <Grid item xs={12} md={8}>
              <Typography variant="h2" sx={{ fontWeight: 800, mb: 2 }}>
                Rhesus Negatif <Box component="span" sx={{ color: 'yellow' }}>Indonesia</Box>
              </Typography>
              <Typography variant="h5" sx={{ mb: 3, opacity: 0.9 }}>
                Komunitas Sosial Kemanusiaan untuk Pemilik Darah Rhesus Negatif
              </Typography>
              <Typography variant="body1" paragraph>
                Bergabunglah dengan ribuan anggota yang siap saling membantu dalam situasi darurat transfusi darah.
              </Typography>
              <Box sx={{ display: 'flex', gap: 2 }}>
                <Button 
                  variant="contained" 
                  size="large"
                  sx={{ 
                    bgcolor: 'white', 
                    color: 'primary.main',
                    '&:hover': { bgcolor: 'grey.100' }
                  }}
                  onClick={() => setJoinDialog(true)}
                >
                  Gabung Komunitas
                </Button>
                <Button 
                  variant="outlined" 
                  size="large"
                  sx={{ 
                    borderColor: 'white', 
                    color: 'white',
                    '&:hover': { borderColor: 'white', bgcolor: 'rgba(255,255,255,0.1)' }
                  }}
                >
                  Kontak Darurat
                </Button>
              </Box>
            </Grid>
            <Grid item xs={12} md={4}>
              <Box sx={{ textAlign: 'center' }}>
                <Typography variant="h1" sx={{ fontWeight: 800, fontSize: '8rem', opacity: 0.3 }}>
                  RH-
                </Typography>
              </Box>
            </Grid>
          </Grid>
        </Box>
      </Paper>

      {/* Statistics */}
      <Grid container spacing={3} sx={{ mb: 4 }}>
        <Grid item xs={6} md={3}>
          <Card sx={{ textAlign: 'center', p: 2 }}>
            <People sx={{ fontSize: 40, color: 'primary.main', mb: 1 }} />
            <Typography variant="h4">{stats.members.toLocaleString()}</Typography>
            <Typography variant="body2" color="text.secondary">Anggota Aktif</Typography>
          </Card>
        </Grid>
        <Grid item xs={6} md={3}>
          <Card sx={{ textAlign: 'center', p: 2 }}>
            <LocationOn sx={{ fontSize: 40, color: 'success.main', mb: 1 }} />
            <Typography variant="h4">{stats.cities}</Typography>
            <Typography variant="body2" color="text.secondary">Kota</Typography>
          </Card>
        </Grid>
        <Grid item xs={6} md={3}>
          <Card sx={{ textAlign: 'center', p: 2 }}>
            <MedicalServices sx={{ fontSize: 40, color: 'warning.main', mb: 1 }} />
            <Typography variant="h4">{stats.emergencyCalls}</Typography>
            <Typography variant="body2" color="text.secondary">Kasus Darurat</Typography>
          </Card>
        </Grid>
        <Grid item xs={6} md={3}>
          <Card sx={{ textAlign: 'center', p: 2 }}>
            <CheckCircle sx={{ fontSize: 40, color: 'info.main', mb: 1 }} />
            <Typography variant="h4">{stats.successRate}%</Typography>
            <Typography variant="body2" color="text.secondary">Tingkat Keberhasilan</Typography>
          </Card>
        </Grid>
      </Grid>

      {/* About Section */}
      <Paper elevation={2} sx={{ p: 4, mb: 4 }}>
        <Typography variant="h4" gutterBottom sx={{ fontWeight: 700 }}>
          Tentang <Box component="span" sx={{ color: 'primary.main' }}>Komunitas</Box>
        </Typography>
        <Grid container spacing={4}>
          <Grid item xs={12} md={8}>
            <Typography variant="body1" paragraph>
              Rhesus Negatif Indonesia adalah komunitas yang murni bergerak dalam bidang sosial kemasyarakatan 
              (NON PROFIT) yang dibentuk atas dasar kesamaan rhesus darah dan ketergantungan yang tinggi antar 
              sesama pemilik darah rhesus negatif.
            </Typography>
            <Typography variant="body1" paragraph>
              Tujuan utama komunitas ini adalah memastikan setiap anggota yang membutuhkan transfusi darah 
              dapat teratasi dengan cepat, mengingat kelangkaan darah rhesus negatif di Indonesia.
            </Typography>
            <Typography variant="body1">
              Selain itu, komunitas juga aktif dalam sosialisasi dan edukasi kepada masyarakat tentang 
              pentingnya mengetahui rhesus darah.
            </Typography>
          </Grid>
          <Grid item xs={12} md={4}>
            <Alert severity="info" sx={{ mb: 2 }}>
              <AlertTitle>Info Penting</AlertTitle>
              Pemilik rhesus negatif hanya bisa menerima darah dari sesama rhesus negatif.
            </Alert>
            <Alert severity="warning">
              <AlertTitle>Darurat 24 Jam</AlertTitle>
              Hubungi +628123456789 untuk keadaan darurat
            </Alert>
          </Grid>
        </Grid>
      </Paper>

      {/* How It Works */}
      <Paper elevation={2} sx={{ p: 4, mb: 4 }}>
        <Typography variant="h4" gutterBottom sx={{ fontWeight: 700, textAlign: 'center' }}>
          Bagaimana <Box component="span" sx={{ color: 'primary.main' }}>Cara Kerja</Box>
        </Typography>
        
        <Stepper orientation="vertical" sx={{ mt: 4 }}>
          <Step active>
            <StepLabel>Pendaftaran Anggota</StepLabel>
            <StepContent>
              <Typography>
                Calon anggota mendaftar melalui website atau menghubungi kontak yang tersedia. 
                Data golongan darah dan rhesus akan diverifikasi.
              </Typography>
            </StepContent>
          </Step>
          <Step active>
            <StepLabel>Verifikasi Data</StepLabel>
            <StepContent>
              <Typography>
                Tim verifikasi akan memastikan keabsahan data, termasuk hasil tes golongan darah 
                dari laboratorium atau PMI.
              </Typography>
            </StepContent>
          </Step>
          <Step active>
            <StepLabel>Masuk Grup Komunitas</StepLabel>
            <StepContent>
              <Typography>
                Anggota yang terverifikasi akan dimasukkan ke dalam grup WhatsApp sesuai wilayah 
                untuk memudahkan koordinasi.
              </Typography>
            </StepContent>
          </Step>
          <Step active>
            <StepLabel>Sistem Emergency Response</StepLabel>
            <StepContent>
              <Typography>
                Saat ada permintaan darah, notifikasi akan dikirim ke semua anggota di wilayah 
                tersebut. Anggota yang siap akan merespon.
              </Typography>
            </StepContent>
          </Step>
        </Stepper>
      </Paper>

      {/* Timeline/History */}
      <Paper elevation={2} sx={{ p: 4, mb: 4 }}>
        <Typography variant="h4" gutterBottom sx={{ fontWeight: 700, textAlign: 'center' }}>
          Perjalanan <Box component="span" sx={{ color: 'primary.main' }}>Komunitas</Box>
        </Typography>
        
        <Timeline position="alternate">
          <TimelineItem>
            <TimelineOppositeContent color="text.secondary">
              2018
            </TimelineOppositeContent>
            <TimelineSeparator>
              <StyledTimelineDot>
                <EmojiPeople />
              </StyledTimelineDot>
              <TimelineConnector />
            </TimelineSeparator>
            <TimelineContent>
              <Paper elevation={2} sx={{ p: 2 }}>
                <Typography variant="h6">Awal Berdiri</Typography>
                <Typography>Komunitas dibentuk oleh sekelompok pemilik rhesus negatif di Jakarta</Typography>
              </Paper>
            </TimelineContent>
          </TimelineItem>
          
          <TimelineItem>
            <TimelineOppositeContent color="text.secondary">
              2019
            </TimelineOppositeContent>
            <TimelineSeparator>
              <StyledTimelineDot>
                <Group />
              </StyledTimelineDot>
              <TimelineConnector />
            </TimelineSeparator>
            <TimelineContent>
              <Paper elevation={2} sx={{ p: 2 }}>
                <Typography variant="h6">Ekspansi ke 10 Kota</Typography>
                <Typography>Komunitas berkembang ke 10 kota besar di Indonesia</Typography>
              </Paper>
            </TimelineContent>
          </TimelineItem>
          
          <TimelineItem>
            <TimelineOppositeContent color="text.secondary">
              2020
            </TimelineOppositeContent>
            <TimelineSeparator>
              <StyledTimelineDot>
                <MedicalServices />
              </StyledTimelineDot>
              <TimelineConnector />
            </TimelineSeparator>
            <TimelineContent>
              <Paper elevation={2} sx={{ p: 2 }}>
                <Typography variant="h6">500+ Kasus Tertolong</Typography>
                <Typography>Berhasil menolong lebih dari 500 kasus transfusi darurat</Typography>
              </Paper>
            </TimelineContent>
          </TimelineItem>
          
          <TimelineItem>
            <TimelineOppositeContent color="text.secondary">
              2024
            </TimelineOppositeContent>
            <TimelineSeparator>
              <StyledTimelineDot>
                <VolunteerActivism />
              </StyledTimelineDot>
            </TimelineSeparator>
            <TimelineContent>
              <Paper elevation={2} sx={{ p: 2 }}>
                <Typography variant="h6">15,000+ Anggota</Typography>
                <Typography>Telah mencapai lebih dari 15,000 anggota di seluruh Indonesia</Typography>
              </Paper>
            </TimelineContent>
          </TimelineItem>
        </Timeline>
      </Paper>

      {/* Testimonials */}
      <Paper elevation={2} sx={{ p: 4, mb: 4 }}>
        <Typography variant="h4" gutterBottom sx={{ fontWeight: 700, textAlign: 'center' }}>
          Testimoni <Box component="span" sx={{ color: 'primary.main' }}>Anggota</Box>
        </Typography>
        
        <Grid container spacing={3} sx={{ mt: 2 }}>
          {testimonials.map((testi, index) => (
            <Grid item xs={12} md={4} key={index}>
              <Card sx={{ height: '100%' }}>
                <CardContent>
                  <Box sx={{ display: 'flex', alignItems: 'center', gap: 2, mb: 2 }}>
                    <Avatar sx={{ bgcolor: 'primary.main', width: 50, height: 50 }}>
                      {testi.avatar}
                    </Avatar>
                    <Box>
                      <Typography variant="subtitle1" sx={{ fontWeight: 600 }}>
                        {testi.name}
                      </Typography>
                      <Typography variant="caption" color="text.secondary">
                        {testi.role} • {testi.city}
                      </Typography>
                    </Box>
                  </Box>
                  <Typography variant="body2" color="text.secondary">
                    `&quot`{testi.content}`&quot`
                  </Typography>
                </CardContent>
              </Card>
            </Grid>
          ))}
        </Grid>
      </Paper>

      {/* Emergency Contacts */}
      <Paper elevation={2} sx={{ p: 4, mb: 4, bgcolor: 'error.50' }}>
        <Typography variant="h4" gutterBottom sx={{ fontWeight: 700, color: 'error.main' }}>
          Kontak Darurat per Kota
        </Typography>
        
        <Grid container spacing={2} sx={{ mt: 2 }}>
          {emergencyContacts.map((contact, index) => (
            <Grid item xs={12} sm={6} md={4} key={index}>
              <Card variant="outlined" sx={{ borderColor: 'error.main' }}>
                <CardContent>
                  <Box sx={{ display: 'flex', justifyContent: 'space-between', mb: 1 }}>
                    <Typography variant="h6">{contact.name}</Typography>
                    <Chip label="Siaga 24 Jam" size="small" color="error" />
                  </Box>
                  <Typography variant="body2" gutterBottom>
                    Koordinator: {contact.coordinator}
                  </Typography>
                  <Typography variant="body2" color="primary">
                    {contact.contact}
                  </Typography>
                  <Button 
                    fullWidth 
                    variant="outlined" 
                    color="error" 
                    size="small" 
                    sx={{ mt: 1 }}
                    href={`tel:${contact.contact}`}
                  >
                    Hubungi
                  </Button>
                </CardContent>
              </Card>
            </Grid>
          ))}
        </Grid>
      </Paper>

      {/* FAQ Accordion */}
      <Paper elevation={2} sx={{ p: 4, mb: 4 }}>
        <Typography variant="h4" gutterBottom sx={{ fontWeight: 700, textAlign: 'center' }}>
          Pertanyaan <Box component="span" sx={{ color: 'primary.main' }}>Umum</Box>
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

      {/* Social Media Links */}
      <Paper elevation={2} sx={{ p: 4, textAlign: 'center' }}>
        <Typography variant="h5" gutterBottom>
          Ikuti Kami di Media Sosial
        </Typography>
        <Box sx={{ display: 'flex', gap: 2, justifyContent: 'center', mt: 2 }}>
          <Button
            variant="outlined"
            startIcon={<WhatsApp />}
            href="https://wa.me/628123456789"
            target="_blank"
          >
            WhatsApp
          </Button>
          <Button
            variant="outlined"
            startIcon={<Facebook />}
            href="https://facebook.com/rhesusnegatif"
            target="_blank"
          >
            Facebook
          </Button>
          <Button
            variant="outlined"
            startIcon={<Instagram />}
            href="https://instagram.com/rhesusnegatifindonesia"
            target="_blank"
          >
            Instagram
          </Button>
          <Button
            variant="outlined"
            startIcon={<Email />}
            href="mailto:rhesusnegatif@gmail.com"
          >
            Email
          </Button>
        </Box>
      </Paper>
    </Container>
  );
};

export default RhesusNegatif;