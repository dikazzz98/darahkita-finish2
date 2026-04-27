import React, { useState, useRef, useEffect } from 'react';
import {
  Chat as ChatIcon,
  Close as CloseIcon,
  Send as SendIcon,
  SmartToy as BotIcon,
  Person as PersonIcon,
  Info as InfoIcon,
  Bloodtype as BloodtypeIcon,
  LocationOn as LocationIcon,
  Help as HelpIcon,
  Favorite as FavoriteIcon,
  Schedule as ScheduleIcon
} from '@mui/icons-material';
import axios from 'axios';
import { useAuth } from '../context/AuthContext';
import {
  Avatar,
  Box,
  Chip,
  CircularProgress,
  Dialog,
  DialogContent,
  DialogTitle,
  Fab,
  IconButton,
  Paper,
  Slide,
  TextField,
  Tooltip,
  Typography
} from '@mui/material';

const Transition = React.forwardRef(function Transition(props, ref) {
  return <Slide direction="up" ref={ref} {...props} />;
});

const Chatbot = () => {
  const [open, setOpen] = useState(false);
  const [messages, setMessages] = useState([
    {
      id: 1,
      text: 'Halo! Saya Asisten DarahKita. Ada yang bisa saya bantu?',
      sender: 'bot',
      timestamp: new Date(),
      quickReplies: ['Info Donor Darah', 'Cek Stok Darah', 'Syarat Donor', 'Lokasi PMI']
    }
  ]);
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);
  const [typing, setTyping] = useState(false);
  const messagesEndRef = useRef(null);
  const { user } = useAuth();

  const quickResponses = {
    'Info Donor Darah': 'Untuk mendonorkan darah, Anda perlu:\n\n• Sehat jasmani dan rohani\n• Usia 17-60 tahun\n• Berat badan minimal 45kg\n• Tekanan darah normal\n• Hemoglobin ≥12,5g/dL\n• Tidak dalam masa menstruasi/hamil\n• Interval donor minimal 3 bulan',
    
    'Cek Stok Darah': 'Untuk mengecek stok darah, Anda bisa:\n\n1. Buka menu "Stok Darah" di website\n2. Masukkan nama kota/kabupaten\n3. Lihat ketersediaan darah per golongan\n\nAtau klik tombol di bawah untuk cek sekarang!',
    
    'Syarat Donor': 'Syarat lengkap donor darah:\n\n✅ Usia 17-60 tahun\n✅ Berat badan ≥45kg\n✅ HB ≥12,5g/dL\n✅ Tekanan darah normal\n✅ Tidak demam\n✅ Tidak minum antibiotik\n✅ Interval 3 bulan (L) / 4 bulan (P)\n\nKontraindikasi: HIV/AIDS, Hepatitis, Sifilis, Kanker, Jantung, Epilepsi',
    
    'Lokasi PMI': 'Kami memiliki unit donor di seluruh Indonesia. Silakan gunakan fitur pencarian lokasi di menu "Info Donor" atau izinkan akses lokasi untuk menemukan PMI terdekat.'
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages]);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  const handleSend = async (customMessage = null) => {
    const messageText = customMessage || input;
    if (!messageText.trim()) return;

    const userMessage = {
      id: messages.length + 1,
      text: messageText,
      sender: 'user',
      timestamp: new Date()
    };
    
    setMessages(prev => [...prev, userMessage]);
    setInput('');
    setTyping(true);

    // Simulate typing
    setTimeout(async () => {
      try {
        let response = '';
        const lowerMsg = messageText.toLowerCase();

        // Intent recognition
        if (lowerMsg.includes('donor') || lowerMsg.includes('donor darah')) {
          response = quickResponses['Info Donor Darah'];
        } else if (lowerMsg.includes('stok') || lowerMsg.includes('ketersediaan')) {
          response = quickResponses['Cek Stok Darah'];
        } else if (lowerMsg.includes('syarat') || lowerMsg.includes('kriteria')) {
          response = quickResponses['Syarat Donor'];
        } else if (lowerMsg.includes('lokasi') || lowerMsg.includes('dimana') || lowerMsg.includes('pmi')) {
          response = quickResponses['Lokasi PMI'];
        } else if (lowerMsg.includes('rhesus') || lowerMsg.includes('negatif')) {
          response = 'Pemilik rhesus negatif hanya bisa menerima darah dari sesama rhesus negatif. Kami memiliki komunitas khusus untuk pendonor rhesus negatif. Bergabunglah untuk saling mendukung!';
        } else if (lowerMsg.includes('jadwal') || lowerMsg.includes('buka')) {
          response = 'Unit Donor Darah PMI buka setiap hari:\n• Senin-Jumat: 08.00-20.00\n• Sabtu-Minggu: 09.00-17.00\n• Hari libur nasional: 09.00-15.00';
        } else if (lowerMsg.includes('darurat') || lowerMsg.includes('butuh')) {
          response = 'Jika dalam keadaan darurat, segera hubungi:\n📞 UGD terdekat\n📞 PMI: 021-7992325\n📞 Emergency: 119\n\nAtau buat permintaan darurat melalui menu "Butuh Darah" di website.';
        } else {
          response = 'Maaf, saya belum bisa menjawab pertanyaan tersebut. Silakan pilih topik di bawah ini atau hubungi customer service PMI di 021-7992325.';
        }

        // Save to database if user is logged in
        if (user) {
          try {
            await axios.post('http://localhost:5000/api/chatbot', {
              message: messageText,
              userId: user.id
            });
          } catch (error) {
            console.error('Error saving chat:', error);
          }
        }

        const botMessage = {
          id: messages.length + 2,
          text: response,
          sender: 'bot',
          timestamp: new Date(),
          quickReplies: Object.keys(quickResponses)
        };

        setMessages(prev => [...prev, botMessage]);
      } catch (error) {
        setMessages(prev => [...prev, {
          id: messages.length + 2,
          text: 'Maaf, terjadi kesalahan. Silakan coba lagi nanti.',
          sender: 'bot',
          timestamp: new Date()
        }]);
      } finally {
        setTyping(false);
      }
    }, 1500);
  };

  const handleKeyPress = (e) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSend();
    }
  };

  const formatTime = (date) => {
    return new Date(date).toLocaleTimeString('id-ID', { 
      hour: '2-digit', 
      minute: '2-digit' 
    });
  };

  return (
    <>
      <Tooltip title="Chat dengan Asisten" arrow>
        <Fab
          color="primary"
          sx={{
            position: 'fixed',
            bottom: 20,
            right: 20,
            zIndex: 1000,
            width: 60,
            height: 60,
            boxShadow: '0 4px 20px rgba(198, 40, 40, 0.3)',
            '&:hover': {
              transform: 'scale(1.1)',
              transition: 'transform 0.2s'
            }
          }}
          onClick={() => setOpen(true)}
        >
          <ChatIcon sx={{ fontSize: 30 }} />
        </Fab>
      </Tooltip>

      <Dialog
        open={open}
        onClose={() => setOpen(false)}
        TransitionComponent={Transition}
        maxWidth="sm"
        fullWidth
        PaperProps={{
          sx: {
            height: '80vh',
            maxHeight: '700px',
            borderRadius: 3,
            overflow: 'hidden'
          }
        }}
      >
        {/* Header */}
        <DialogTitle sx={{ 
          bgcolor: 'primary.main', 
          color: 'white',
          p: 2,
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center'
        }}>
          <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5 }}>
            <Avatar sx={{ bgcolor: 'white', width: 40, height: 40 }}>
              <BotIcon sx={{ color: 'primary.main' }} />
            </Avatar>
            <Box>
              <Typography variant="h6" sx={{ fontWeight: 600 }}>
                Asisten DarahKita
              </Typography>
              <Typography variant="caption" sx={{ opacity: 0.9 }}>
                Online • Siap membantu
              </Typography>
            </Box>
          </Box>
          <IconButton onClick={() => setOpen(false)} sx={{ color: 'white' }}>
            <CloseIcon />
          </IconButton>
        </DialogTitle>

        {/* Chat Area */}
        <DialogContent sx={{ 
          p: 0, 
          display: 'flex', 
          flexDirection: 'column',
          bgcolor: '#f8fafc'
        }}>
          <Box sx={{ 
            flex: 1, 
            overflow: 'auto', 
            p: 2,
            display: 'flex',
            flexDirection: 'column',
            gap: 2
          }}>
            {messages.map((msg) => (
              <Box
                key={msg.id}
                sx={{
                  display: 'flex',
                  justifyContent: msg.sender === 'user' ? 'flex-end' : 'flex-start',
                  gap: 1
                }}
              >
                {msg.sender === 'bot' && (
                  <Avatar sx={{ bgcolor: 'primary.main', width: 36, height: 36 }}>
                    <BotIcon sx={{ fontSize: 20 }} />
                  </Avatar>
                )}
                
                <Box sx={{ maxWidth: '70%' }}>
                  <Paper
                    elevation={1}
                    sx={{
                      p: 2,
                      bgcolor: msg.sender === 'user' ? 'primary.main' : 'white',
                      color: msg.sender === 'user' ? 'white' : 'text.primary',
                      borderRadius: msg.sender === 'user' 
                        ? '20px 20px 4px 20px' 
                        : '20px 20px 20px 4px',
                      boxShadow: '0 2px 8px rgba(0,0,0,0.05)'
                    }}
                  >
                    <Typography variant="body2" sx={{ whiteSpace: 'pre-line' }}>
                      {msg.text}
                    </Typography>
                    
                    {/* Quick Replies */}
                    {msg.quickReplies && msg.sender === 'bot' && (
                      <Box sx={{ 
                        display: 'flex', 
                        gap: 1, 
                        flexWrap: 'wrap',
                        mt: 2
                      }}>
                        {msg.quickReplies.map((reply) => (
                          <Chip
                            key={reply}
                            label={reply}
                            size="small"
                            onClick={() => handleSend(reply)}
                            sx={{
                              bgcolor: 'rgba(198,40,40,0.1)',
                              color: 'primary.main',
                              '&:hover': {
                                bgcolor: 'primary.main',
                                color: 'white'
                              }
                            }}
                          />
                        ))}
                      </Box>
                    )}
                  </Paper>
                  
                  <Typography 
                    variant="caption" 
                    sx={{ 
                      display: 'block',
                      mt: 0.5,
                      ml: 1,
                      color: 'text.disabled'
                    }}
                  >
                    {formatTime(msg.timestamp)}
                  </Typography>
                </Box>

                {msg.sender === 'user' && (
                  <Avatar sx={{ bgcolor: 'secondary.main', width: 36, height: 36 }}>
                    <PersonIcon sx={{ fontSize: 20 }} />
                  </Avatar>
                )}
              </Box>
            ))}

            {typing && (
              <Box sx={{ display: 'flex', justifyContent: 'flex-start', gap: 1 }}>
                <Avatar sx={{ bgcolor: 'primary.main', width: 36, height: 36 }}>
                  <BotIcon sx={{ fontSize: 20 }} />
                </Avatar>
                <Paper sx={{ p: 2, bgcolor: 'white', borderRadius: '20px 20px 20px 4px' }}>
                  <Box sx={{ display: 'flex', gap: 0.5 }}>
                    <CircularProgress size={8} sx={{ color: 'primary.main' }} />
                    <CircularProgress size={8} sx={{ color: 'primary.main', animationDelay: '0.2s' }} />
                    <CircularProgress size={8} sx={{ color: 'primary.main', animationDelay: '0.4s' }} />
                  </Box>
                </Paper>
              </Box>
            )}
            
            <div ref={messagesEndRef} />
          </Box>

          {/* Suggested Topics */}
          {messages.length < 3 && (
            <Box sx={{ px: 2, pb: 1 }}>
              <Typography variant="caption" color="text.secondary" gutterBottom>
                Topik yang sering ditanyakan:
              </Typography>
              <Box sx={{ display: 'flex', gap: 1, flexWrap: 'wrap' }}>
                {[
                  { icon: <BloodtypeIcon />, text: 'Syarat Donor' },
                  { icon: <LocationIcon />, text: 'Lokasi PMI' },
                  { icon: <ScheduleIcon />, text: 'Jadwal' },
                  { icon: <FavoriteIcon />, text: 'Rhesus Negatif' }
                ].map((topic) => (
                  <Chip
                    key={topic.text}
                    icon={topic.icon}
                    label={topic.text}
                    size="small"
                    onClick={() => handleSend(topic.text)}
                    variant="outlined"
                    sx={{ 
                      borderColor: 'grey.300',
                      '&:hover': {
                        borderColor: 'primary.main',
                        color: 'primary.main'
                      }
                    }}
                  />
                ))}
              </Box>
            </Box>
          )}

          {/* Input Area */}
          <Box sx={{ p: 2, borderTop: '1px solid', borderColor: 'divider', bgcolor: 'white' }}>
            <Box sx={{ display: 'flex', gap: 1 }}>
              <TextField
                fullWidth
                size="small"
                placeholder="Ketik pesan Anda..."
                value={input}
                onChange={(e) => setInput(e.target.value)}
                onKeyPress={handleKeyPress}
                disabled={typing}
                multiline
                maxRows={3}
                sx={{
                  '& .MuiOutlinedInput-root': {
                    borderRadius: 3,
                    bgcolor: '#f8fafc'
                  }
                }}
              />
              <IconButton 
                color="primary" 
                onClick={() => handleSend()}
                disabled={typing || !input.trim()}
                sx={{ 
                  bgcolor: 'primary.main',
                  color: 'white',
                  '&:hover': {
                    bgcolor: 'primary.dark'
                  },
                  '&.Mui-disabled': {
                    bgcolor: 'grey.300'
                  }
                }}
              >
                <SendIcon />
              </IconButton>
            </Box>
            
            <Typography 
              variant="caption" 
              color="text.disabled" 
              sx={{ 
                display: 'block',
                textAlign: 'center',
                mt: 1
              }}
            >
              Chat ini dilayani oleh AI. Untuk keadaan darurat, hubungi 119
            </Typography>
          </Box>
        </DialogContent>
      </Dialog>
    </>
  );
};

export default Chatbot;