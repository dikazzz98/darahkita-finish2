import React, { useState, useEffect } from 'react';
import {
  Box,
  IconButton,
  MobileStepper,
  Paper,
  Typography,
  useTheme
} from '@mui/material';
import {
  KeyboardArrowLeft,
  KeyboardArrowRight,
  FiberManualRecord as DotIcon,
  FiberManualRecordOutlined as DotOutlineIcon
} from '@mui/icons-material';
import { styled } from '@mui/material/styles';

const SliderContainer = styled(Box)(({ theme }) => ({
  position: 'relative',
  width: '100%',
  overflow: 'hidden',
  borderRadius: theme.shape.borderRadius,
  '&:hover .slider-controls': {
    opacity: 1
  }
}));

const SliderImage = styled('img')({
  width: '100%',
  height: '100%',
  objectFit: 'cover',
  transition: 'transform 0.3s ease-in-out',
  '&:hover': {
    transform: 'scale(1.05)'
  }
});

const ImageSlider = ({
  images = [],
  autoPlay = true,
  interval = 5000,
  showDots = true,
  showArrows = true,
  showCaption = false,
  height = 400
}) => {
  const theme = useTheme();
  const [activeStep, setActiveStep] = useState(0);
  const maxSteps = images.length;

  useEffect(() => {
    if (!autoPlay || maxSteps === 0) return;

    const timer = setInterval(() => {
      setActiveStep((prevStep) => (prevStep + 1) % maxSteps);
    }, interval);

    return () => clearInterval(timer);
  }, [autoPlay, interval, maxSteps]);

  const handleNext = () => {
    setActiveStep((prevStep) => (prevStep + 1) % maxSteps);
  };

  const handleBack = () => {
    setActiveStep((prevStep) => (prevStep - 1 + maxSteps) % maxSteps);
  };

  const handleStepChange = (step) => {
    setActiveStep(step);
  };

  if (maxSteps === 0) {
    return (
      <Box
        sx={{
          height,
          bgcolor: 'grey.200',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          borderRadius: 2
        }}
      >
        <Typography color="text.secondary">Tidak ada gambar</Typography>
      </Box>
    );
  }

  return (
    <SliderContainer sx={{ height }}>
      {/* Main Image */}
      <Box sx={{ position: 'relative', height: '100%', width: '100%' }}>
        <SliderImage
          src={images[activeStep].src}
          alt={images[activeStep].alt || `Slide ${activeStep + 1}`}
        />

        {/* Caption */}
        {showCaption && images[activeStep].caption && (
          <Paper
            sx={{
              position: 'absolute',
              bottom: 0,
              left: 0,
              right: 0,
              p: 2,
              bgcolor: 'rgba(0,0,0,0.6)',
              color: 'white'
            }}
          >
            <Typography variant="h6">{images[activeStep].caption.title}</Typography>
            <Typography variant="body2">{images[activeStep].caption.description}</Typography>
          </Paper>
        )}

        {/* Arrows */}
        {showArrows && maxSteps > 1 && (
          <Box
            className="slider-controls"
            sx={{
              position: 'absolute',
              top: '50%',
              left: 0,
              right: 0,
              transform: 'translateY(-50%)',
              display: 'flex',
              justifyContent: 'space-between',
              px: 1,
              opacity: { xs: 1, md: 0 },
              transition: 'opacity 0.3s'
            }}
          >
            <IconButton
              onClick={handleBack}
              sx={{
                bgcolor: 'rgba(255,255,255,0.8)',
                '&:hover': { bgcolor: 'white' }
              }}
            >
              <KeyboardArrowLeft />
            </IconButton>
            <IconButton
              onClick={handleNext}
              sx={{
                bgcolor: 'rgba(255,255,255,0.8)',
                '&:hover': { bgcolor: 'white' }
              }}
            >
              <KeyboardArrowRight />
            </IconButton>
          </Box>
        )}
      </Box>

      {/* Dots */}
      {showDots && maxSteps > 1 && (
        <Box
          sx={{
            position: 'absolute',
            bottom: 16,
            left: '50%',
            transform: 'translateX(-50%)',
            display: 'flex',
            gap: 1,
            bgcolor: 'rgba(0,0,0,0.3)',
            px: 2,
            py: 1,
            borderRadius: 4
          }}
        >
          {images.map((_, index) => (
            <Box
              key={index}
              onClick={() => handleStepChange(index)}
              sx={{
                cursor: 'pointer',
                color: index === activeStep ? 'white' : 'rgba(255,255,255,0.5)',
                fontSize: index === activeStep ? 16 : 12,
                transition: 'all 0.3s'
              }}
            >
              {index === activeStep ? <DotIcon /> : <DotOutlineIcon />}
            </Box>
          ))}
        </Box>
      )}

      {/* Mobile Stepper */}
      <MobileStepper
        steps={maxSteps}
        position="static"
        activeStep={activeStep}
        sx={{ 
          display: { xs: 'flex', md: 'none' },
          bgcolor: 'transparent',
          position: 'absolute',
          bottom: 0,
          left: 0,
          right: 0
        }}
        nextButton={<Box />}
        backButton={<Box />}
      />
    </SliderContainer>
  );
};

export default ImageSlider;