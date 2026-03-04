// src/pages/index.js
import { useState, useEffect } from 'react';
import axios from 'axios';
import {
  Box,
  Heading,
  Text,
  Input,
  Button,
  VStack,
  HStack,
  Alert,
  AlertIcon,
  AlertTitle,
  AlertDescription,
  CloseButton,
  Spinner,
  useToast,
  Flex,
} from '@chakra-ui/react';

export default function Home() {
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [message, setMessage] = useState('');
  const [token, setToken] = useState('');
  const [loading, setLoading] = useState(false);
  const toast = useToast();

  useEffect(() => {
    if (typeof window !== 'undefined') {
      const storedToken = localStorage.getItem('token') || '';
      setToken(storedToken);
    }
  }, []);

  const handleRegister = async () => {
    if (!username || !password) {
      toast({
        title: '輸入不完整',
        description: '請填寫用戶名及密碼',
        status: 'warning',
        duration: 3000,
        isClosable: true,
      });
      return;
    }

    setLoading(true);
    try {
      await axios.post('http://127.0.0.1:8000/register', null, {
        params: { username, password }
      });
      toast({
        title: '註冊成功',
        description: '請登入繼續',
        status: 'success',
        duration: 3000,
        isClosable: true,
      });
      setMessage('');
    } catch (err) {
      toast({
        title: '註冊失敗',
        description: err.response?.data?.detail || err.message,
        status: 'error',
        duration: 5000,
        isClosable: true,
      });
    } finally {
      setLoading(false);
    }
  };

  const handleLogin = async () => {
    if (!username || !password) {
      toast({
        title: '輸入不完整',
        description: '請填寫用戶名及密碼',
        status: 'warning',
        duration: 3000,
        isClosable: true,
      });
      return;
    }

    setLoading(true);
    try {
      const res = await axios.post('http://127.0.0.1:8000/token', 
        new URLSearchParams({ username, password }), 
        { headers: { 'Content-Type': 'application/x-www-form-urlencoded' } }
      );
      const newToken = res.data.access_token;
      if (typeof window !== 'undefined') {
        localStorage.setItem('token', newToken);
      }
      setToken(newToken);
      toast({
        title: '登入成功',
        status: 'success',
        duration: 3000,
        isClosable: true,
      });
    } catch (err) {
      toast({
        title: '登入失敗',
        description: err.response?.data?.detail || err.message,
        status: 'error',
        duration: 5000,
        isClosable: true,
      });
    } finally {
      setLoading(false);
    }
  };

  const handleLogout = () => {
    if (typeof window !== 'undefined') {
      localStorage.removeItem('token');
    }
    setToken('');
    toast({
      title: '已登出',
      status: 'info',
      duration: 3000,
      isClosable: true,
    });
  };

  return (
    <Box minH="100vh" bgGradient="linear(to-br, blue.50, purple.50, pink.50)" py={{ base: 8, md: 12 }}>
      <Box maxW="md" mx="auto" px={6}>
        <Box
          bg="white"
          p={10}
          rounded="2xl"
          shadow="2xl"
          borderWidth="1px"
          borderColor="gray.100"
        >
          <Heading
            size={{ base: '2xl', md: '3xl' }}
            textAlign="center"
            mb={10}
            bgGradient="linear(to-r, blue.600, purple.600)"
            bgClip="text"
          >
            活動照片 AI 分發系統
          </Heading>

          {!token ? (
            <VStack spacing={6}>
              <Input
                placeholder="用戶名 (username)"
                value={username}
                onChange={(e) => setUsername(e.target.value)}
                size="lg"
                focusBorderColor="blue.500"
                _placeholder={{ color: 'gray.500' }}
              />

              <Input
                type="password"
                placeholder="密碼 (password)"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                size="lg"
                focusBorderColor="blue.500"
                _placeholder={{ color: 'gray.500' }}
              />

              <HStack w="full" spacing={4}>
                <Button
                  colorScheme="green"
                  size="lg"
                  w="full"
                  isLoading={loading}
                  loadingText="註冊中..."
                  onClick={handleRegister}
                >
                  註冊
                </Button>
                <Button
                  colorScheme="blue"
                  size="lg"
                  w="full"
                  isLoading={loading}
                  loadingText="登入中..."
                  onClick={handleLogin}
                >
                  登入
                </Button>
              </HStack>
            </VStack>
          ) : (
            <VStack spacing={8} textAlign="center">
              <Box>
                <Text fontSize="lg" fontWeight="medium" color="gray.700">
                  已登入成功！
                </Text>
                <Text fontSize="sm" color="gray.500" mt={2}>
                  Token 前綴：{token.substring(0, 20)}...
                </Text>
              </Box>

              <VStack w="full" spacing={4}>
                <Button
                  colorScheme="indigo"
                  size="lg"
                  w="full"
                  onClick={() => window.location.href = '/create-event'}
                >
                  建立新活動
                </Button>

                <Button
                  colorScheme="purple"
                  size="lg"
                  w="full"
                  onClick={() => window.location.href = '/my-events'}
                >
                  查看我的活動
                </Button>

                <Button
                  colorScheme="red"
                  variant="outline"
                  size="lg"
                  w="full"
                  onClick={handleLogout}
                >
                  登出
                </Button>
              </VStack>
            </VStack>
          )}

          {/* 訊息顯示 */}
          {message && (
            <Alert status={message.includes('成功') ? 'success' : 'error'} mt={8} borderRadius="lg">
              <AlertIcon />
              <Box flex="1">
                <AlertTitle>{message.includes('成功') ? '操作成功' : '操作失敗'}</AlertTitle>
                <AlertDescription>{message}</AlertDescription>
              </Box>
              <CloseButton position="absolute" right="8px" top="8px" onClick={() => setMessage('')} />
            </Alert>
          )}
        </Box>
      </Box>
    </Box>
  );
}