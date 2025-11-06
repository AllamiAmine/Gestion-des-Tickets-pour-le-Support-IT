'use client';

import React from 'react';
import { 
  Box, 
  Container, 
  Typography, 
  Grid, 
  Card, 
  CardContent, 
  Button,
  Chip,
  Avatar,
  Stack,
  Paper,
  LinearProgress
} from '@mui/material';
import {
  SupportAgent,
  Dashboard,
  Security,
  Speed,
  Groups,
  Analytics
} from '@mui/icons-material';

const ProPage = () => {
  const features = [
    {
      icon: <SupportAgent sx={{ fontSize: 40, color: '#1976d2' }} />,
      title: 'Smart Ticket Management',
      description: 'Automated ticket routing, priority assignment, and real-time status tracking for efficient support operations.'
    },
    {
      icon: <Dashboard sx={{ fontSize: 40, color: '#1976d2' }} />,
      title: 'Advanced Analytics',
      description: 'Comprehensive dashboards with performance metrics, resolution times, and team productivity insights.'
    },
    {
      icon: <Security sx={{ fontSize: 40, color: '#1976d2' }} />,
      title: 'Enterprise Security',
      description: 'JWT authentication, role-based access control, and secure API endpoints for data protection.'
    },
    {
      icon: <Speed sx={{ fontSize: 40, color: '#1976d2' }} />,
      title: 'High Performance',
      description: 'Built with Spring Boot and React for lightning-fast response times and seamless user experience.'
    },
    {
      icon: <Groups sx={{ fontSize: 40, color: '#1976d2' }} />,
      title: 'Team Collaboration',
      description: 'Multi-role support for admins, technicians, and users with customized workflows and permissions.'
    },
    {
      icon: <Analytics sx={{ fontSize: 40, color: '#1976d2' }} />,
      title: 'Smart Reporting',
      description: 'Automated reports, SLA tracking, and performance analytics to optimize your support operations.'
    }
  ];

  const stats = [
    { label: 'Tickets Resolved', value: '2,847', progress: 85 },
    { label: 'Response Time', value: '< 2 min', progress: 95 },
    { label: 'Customer Satisfaction', value: '98.5%', progress: 98 },
    { label: 'Active Users', value: '1,234', progress: 78 }
  ];

  const techStack = [
    'Spring Boot 3.1.5',
    'React 18',
    'Next.js 13',
    'Material-UI',
    'MySQL',
    'JWT Security',
    'TypeScript',
    'REST API'
  ];

  return (
    <Box sx={{ minHeight: '100vh', bgcolor: '#f5f5f5' }}>
      {/* Hero Section */}
      <Box
        sx={{
          background: 'linear-gradient(135deg, #1976d2 0%, #1565c0 100%)',
          color: 'white',
          py: 8,
          position: 'relative',
          overflow: 'hidden'
        }}
      >
        <Container maxWidth="lg">
          <Grid container spacing={4} alignItems="center">
            <Grid item xs={12} md={6}>
              <Typography variant="h2" component="h1" gutterBottom sx={{ fontWeight: 'bold' }}>
                Professional Helpdesk
                <Typography component="span" sx={{ color: '#90caf9', display: 'block' }}>
                  Management System
                </Typography>
              </Typography>
              <Typography variant="h5" sx={{ mb: 4, opacity: 0.9 }}>
                Enterprise-grade IT support platform built with modern technologies
              </Typography>
              <Stack direction="row" spacing={2}>
                <Button
                  variant="contained"
                  size="large"
                  sx={{
                    bgcolor: 'white',
                    color: '#1976d2',
                    '&:hover': { bgcolor: '#f5f5f5' }
                  }}
                >
                  View Dashboard
                </Button>
                <Button
                  variant="outlined"
                  size="large"
                  sx={{
                    borderColor: 'white',
                    color: 'white',
                    '&:hover': { borderColor: '#90caf9', bgcolor: 'rgba(255,255,255,0.1)' }
                  }}
                >
                  Learn More
                </Button>
              </Stack>
            </Grid>
            <Grid item xs={12} md={6}>
              <Box sx={{ textAlign: 'center' }}>
                <Paper
                  elevation={8}
                  sx={{
                    p: 3,
                    bgcolor: 'rgba(255,255,255,0.1)',
                    backdropFilter: 'blur(10px)',
                    border: '1px solid rgba(255,255,255,0.2)'
                  }}
                >
                  <Typography variant="h4" gutterBottom>
                    Live System Stats
                  </Typography>
                  <Grid container spacing={2}>
                    {stats.map((stat, index) => (
                      <Grid item xs={6} key={index}>
                        <Typography variant="h6" sx={{ color: '#90caf9' }}>
                          {stat.value}
                        </Typography>
                        <Typography variant="body2" sx={{ mb: 1 }}>
                          {stat.label}
                        </Typography>
                        <LinearProgress
                          variant="determinate"
                          value={stat.progress}
                          sx={{
                            bgcolor: 'rgba(255,255,255,0.2)',
                            '& .MuiLinearProgress-bar': { bgcolor: '#90caf9' }
                          }}
                        />
                      </Grid>
                    ))}
                  </Grid>
                </Paper>
              </Box>
            </Grid>
          </Grid>
        </Container>
      </Box>

      {/* Features Section */}
      <Container maxWidth="lg" sx={{ py: 8 }}>
        <Typography variant="h3" component="h2" textAlign="center" gutterBottom sx={{ mb: 6 }}>
          Powerful Features
        </Typography>
        <Grid container spacing={4}>
          {features.map((feature, index) => (
            <Grid item xs={12} md={4} key={index}>
              <Card
                sx={{
                  height: '100%',
                  transition: 'transform 0.3s ease-in-out',
                  '&:hover': { transform: 'translateY(-8px)' }
                }}
              >
                <CardContent sx={{ p: 3, textAlign: 'center' }}>
                  <Box sx={{ mb: 2 }}>
                    {feature.icon}
                  </Box>
                  <Typography variant="h5" component="h3" gutterBottom>
                    {feature.title}
                  </Typography>
                  <Typography variant="body1" color="text.secondary">
                    {feature.description}
                  </Typography>
                </CardContent>
              </Card>
            </Grid>
          ))}
        </Grid>
      </Container>

      {/* Tech Stack Section */}
      <Box sx={{ bgcolor: 'white', py: 8 }}>
        <Container maxWidth="lg">
          <Typography variant="h3" component="h2" textAlign="center" gutterBottom sx={{ mb: 6 }}>
            Built with Modern Technologies
          </Typography>
          <Grid container spacing={3} justifyContent="center">
            {techStack.map((tech, index) => (
              <Grid item key={index}>
                <Chip
                  label={tech}
                  variant="outlined"
                  sx={{
                    fontSize: '1rem',
                    py: 2,
                    px: 1,
                    height: 'auto',
                    '& .MuiChip-label': { px: 2 }
                  }}
                />
              </Grid>
            ))}
          </Grid>
        </Container>
      </Box>

      {/* CTA Section */}
      <Box
        sx={{
          background: 'linear-gradient(135deg, #263238 0%, #37474f 100%)',
          color: 'white',
          py: 8
        }}
      >
        <Container maxWidth="md" sx={{ textAlign: 'center' }}>
          <Typography variant="h3" component="h2" gutterBottom>
            Ready to Transform Your Support?
          </Typography>
          <Typography variant="h6" sx={{ mb: 4, opacity: 0.9 }}>
            Experience the power of professional helpdesk management
          </Typography>
          <Stack direction="row" spacing={2} justifyContent="center">
            <Button
              variant="contained"
              size="large"
              sx={{
                bgcolor: '#1976d2',
                '&:hover': { bgcolor: '#1565c0' }
              }}
            >
              Get Started
            </Button>
            <Button
              variant="outlined"
              size="large"
              sx={{
                borderColor: 'white',
                color: 'white',
                '&:hover': { borderColor: '#90caf9', bgcolor: 'rgba(255,255,255,0.1)' }
              }}
            >
              Contact Sales
            </Button>
          </Stack>
        </Container>
      </Box>

      {/* Footer */}
      <Box sx={{ bgcolor: '#1a1a1a', color: 'white', py: 4 }}>
        <Container maxWidth="lg">
          <Typography variant="body2" textAlign="center" sx={{ opacity: 0.7 }}>
            © 2024 Professional Helpdesk System. Built with Spring Boot & React.
          </Typography>
        </Container>
      </Box>
    </Box>
  );
};

export default ProPage;
