// src/pages/manage/[id].js
import { useState, useEffect } from 'react';
import { useRouter } from 'next/router';
import axios from 'axios';
import {
  Box,
  Heading,
  Text,
  Button,
  Input,
  Flex,
  SimpleGrid,
  Stack,
  Image,
  Card,
  CardBody,
  CardFooter,
  Badge,
  Spinner,
  useToast,
  Alert,
  AlertIcon,
  AlertDescription,
  Center,
  VStack,
  HStack,
} from '@chakra-ui/react';
import { QRCodeSVG } from 'qrcode.react';
import { CopyIcon, DeleteIcon, RefreshIcon } from '@chakra-ui/icons';

export default function ManageEvent() {
  const router = useRouter();
  const { id } = router.query;
  const toast = useToast();

  const [eventData, setEventData] = useState(null);
  const [photos, setPhotos] = useState([]);
  const [logoUrl, setLogoUrl] = useState('https://via.placeholder.com/180x180/3182ce/ffffff?text=活動Logo');
  const [loading, setLoading] = useState(true);
  const [uploading, setUploading] = useState(false);
  const [uploadingLogo, setUploadingLogo] = useState(false);
  const [message, setMessage] = useState('');
  const [token, setToken] = useState('');

  // 讀取 token
  useEffect(() => {
    if (typeof window !== 'undefined') {
      const storedToken = localStorage.getItem('token') || '';
      setToken(storedToken);
    }
  }, []);

  // 載入活動資料
  const fetchEvent = async () => {
    if (!id || !token) return;

    setLoading(true);
    try {
      const res = await axios.get(`http://127.0.0.1:8000/get_event_info/${id}`, {
        headers: { Authorization: `Bearer ${token}` }
      });
      setEventData(res.data);
      setPhotos(res.data.photos || []);
      setLogoUrl(res.data.logo_url || 'https://via.placeholder.com/180x180/3182ce/ffffff?text=活動Logo');
    } catch (err) {
      toast({
        title: '載入失敗',
        description: err.response?.data?.detail || err.message,
        status: 'error',
        duration: 5000,
        isClosable: true,
      });
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchEvent();
  }, [id, token]);

  // 上傳活動照片
  const handleUpload = async (e) => {
    const files = e.target.files;
    if (!files.length || !token || !id) return;

    setUploading(true);
    const formData = new FormData();
    for (let file of files) {
      formData.append('files', file);
    }

    try {
      await axios.post(`http://127.0.0.1:8000/upload_photos/${id}`, formData, {
        headers: {
          Authorization: `Bearer ${token}`,
          'Content-Type': 'multipart/form-data'
        }
      });
      toast({
        title: '上傳成功',
        status: 'success',
        duration: 3000,
        isClosable: true,
      });
      fetchEvent();
    } catch (err) {
      toast({
        title: '上傳失敗',
        description: err.response?.data?.detail || err.message,
        status: 'error',
        duration: 5000,
        isClosable: true,
      });
    } finally {
      setUploading(false);
      e.target.value = '';
    }
  };

  // 上傳活動 Logo
  const handleUploadLogo = async (e) => {
    const file = e.target.files[0];
    if (!file || !token || !id) return;

    setUploadingLogo(true);
    const formData = new FormData();
    formData.append('logo', file);

    try {
      const res = await axios.post(`http://127.0.0.1:8000/upload_logo/${id}`, formData, {
        headers: {
          Authorization: `Bearer ${token}`,
          'Content-Type': 'multipart/form-data'
        }
      });
      setLogoUrl(res.data.logo_url);
      toast({
        title: 'Logo 上傳成功',
        status: 'success',
        duration: 3000,
        isClosable: true,
      });
    } catch (err) {
      toast({
        title: 'Logo 上傳失敗',
        description: err.response?.data?.detail || err.message,
        status: 'error',
        duration: 5000,
        isClosable: true,
      });
    } finally {
      setUploadingLogo(false);
      e.target.value = '';
    }
  };

  // 複製活動連結
  const handleCopy = () => {
    if (eventData?.event_url) {
      navigator.clipboard.writeText(eventData.event_url);
      toast({
        title: '已複製連結',
        status: 'success',
        duration: 2000,
        isClosable: true,
      });
    }
  };

  if (loading) {
    return (
      <Flex minH="100vh" align="center" justify="center" bgGradient="linear(to-br, blue.50, purple.50)">
        <Spinner thickness="4px" speed="0.65s" emptyColor="gray.200" color="blue.500" size="xl" />
      </Flex>
    );
  }

  if (!eventData) {
    return (
      <Flex minH="100vh" align="center" justify="center" bgGradient="linear(to-br, blue.50, purple.50)">
        <Alert status="error" variant="subtle" flexDirection="column" alignItems="center" justifyContent="center" textAlign="center" p={6} borderRadius="lg">
          <AlertIcon boxSize="40px" mr={0} />
          <AlertTitle mt={4} mb={1} fontSize="xl">
            載入失敗
          </AlertTitle>
          <AlertDescription maxWidth="sm">
            {message || '活動不存在或無權限，請確認 ID 及登入狀態'}
          </AlertDescription>
        </Alert>
      </Flex>
    );
  }

  const eventUrl = eventData.event_url || `http://localhost:3000/event/${id}`;

  return (
    <Box minH="100vh" bgGradient="linear(to-br, blue.50, purple.50, pink.50)" p={{ base: 6, md: 10 }}>
      <Box maxW="7xl" mx="auto">
        {/* Logo 上傳區 */}
        <Card mb={10} shadow="2xl" borderRadius="2xl" overflow="hidden">
          <CardBody p={8}>
            <Flex direction={{ base: 'column', md: 'row' }} align="center" gap={8}>
              <Box flexShrink={0} textAlign="center">
                <Box
                  bg="white"
                  p={6}
                  rounded="full"
                  shadow="xl"
                  borderWidth="6px"
                  borderColor="white"
                >
                  <Image
                    src={logoUrl}
                    alt="活動 Logo"
                    boxSize={{ base: '140px', md: '180px' }}
                    objectFit="contain"
                    rounded="full"
                  />
                </Box>
                <Text mt={4} fontSize="sm" color="gray.600">
                  目前 Logo
                </Text>
              </Box>

              <Box flex="1">
                <Heading size="md" mb={4} color="gray.700">
                  上傳或更換活動 Logo
                </Heading>
                <Text mb={4} color="gray.600">
                  建議使用正方形圖片（512x512 以上），支援 JPG/PNG
                </Text>
                <Input
                  type="file"
                  accept="image/*"
                  onChange={handleUploadLogo}
                  disabled={uploadingLogo}
                  size="lg"
                  p={2}
                  border="2px dashed"
                  borderColor="blue.300"
                  borderRadius="lg"
                  _hover={{ borderColor: 'blue.500' }}
                />
                {uploadingLogo && <Text mt={3} color="blue.600">上傳中...</Text>}
              </Box>
            </Flex>
          </CardBody>
        </Card>

        {/* 標題 + 操作 */}
        <Flex justify="space-between" align="center" mb={10} flexDir={{ base: 'column', md: 'row' }} gap={6}>
          <Box>
            <Heading size={{ base: '2xl', md: '3xl' }} color="gray.800" mb={2}>
              活動管理中心
            </Heading>
            <Text fontSize="xl" color="gray.600">
              {eventData.name || '未命名活動'} • ID: {id}
            </Text>
          </Box>

          <Stack direction={{ base: 'column', sm: 'row' }} spacing={4}>
            <Button colorScheme="blue" size="lg" leftIcon={<CopyIcon />} onClick={handleCopy}>
              複製活動連結
            </Button>
            <Button colorScheme="gray" size="lg" onClick={() => router.push('/')}>
              返回首頁
            </Button>
          </Stack>
        </Flex>

        {/* 上傳照片區域 */}
        <Card mb={10} shadow="xl" borderRadius="2xl" overflow="hidden">
          <CardBody p={8}>
            <Heading size="lg" mb={6} color="gray.700">
              上傳活動照片
            </Heading>
            <Flex direction={{ base: 'column', md: 'row' }} gap={6} align="center">
              <Input
                type="file"
                multiple
                accept="image/*"
                onChange={handleUpload}
                disabled={uploading}
                size="lg"
                p={2}
                border="2px dashed"
                borderColor="blue.300"
                borderRadius="lg"
                _hover={{ borderColor: 'blue.500' }}
              />
              <Button
                colorScheme="blue"
                size="lg"
                isLoading={uploading}
                loadingText="上傳中..."
              >
                上傳照片
              </Button>
            </Flex>
          </CardBody>
        </Card>

        {/* 基本資訊卡片 */}
        <SimpleGrid columns={{ base: 1, md: 3 }} spacing={6} mb={10}>
          <Card shadow="md" borderRadius="xl">
            <CardBody>
              <Text fontSize="sm" color="gray.500">活動名稱</Text>
              <Heading size="md" mt={1}>{eventData.name || '未設定'}</Heading>
            </CardBody>
          </Card>

          <Card shadow="md" borderRadius="xl">
            <CardBody>
              <Text fontSize="sm" color="gray.500">建立時間</Text>
              <Heading size="md" mt={1}>
                {eventData.created_at ? new Date(eventData.created_at).toLocaleString('zh-HK') : '未知'}
              </Heading>
            </CardBody>
          </Card>

          <Card shadow="md" borderRadius="xl">
            <CardBody>
              <Text fontSize="sm" color="gray.500">照片總數</Text>
              <Heading size="md" mt={1} color="blue.600">{photos.length}</Heading>
            </CardBody>
          </Card>
        </SimpleGrid>

        {/* QR Code 區 */}
        <Card mb={10} shadow="xl" borderRadius="2xl" overflow="hidden">
          <CardBody p={10} textAlign="center">
            <Heading size="lg" mb={6} color="gray.700">
              活動 QR Code（賓客掃描自拍）
            </Heading>
            <Box display="inline-block" bg="white" p={8} borderRadius="2xl" boxShadow="2xl">
              <QRCodeSVG value={eventUrl} size={240} level="Q" />
            </Box>
            <Text mt={6} color="gray.600">
              可放場地大螢幕、海報或群組分享
            </Text>
          </CardBody>
        </Card>

        {/* 照片總覽 */}
        <Card shadow="xl" borderRadius="2xl">
          <CardBody p={10}>
            <Heading size="lg" mb={6} color="gray.700">
              所有照片
            </Heading>
            {photos.length === 0 ? (
              <Text textAlign="center" color="gray.500" fontSize="lg" py={12}>
                暫無照片，請上傳
              </Text>
            ) : (
              <SimpleGrid columns={{ base: 2, md: 3, lg: 4 }} spacing={6}>
                {photos.map((photo, index) => (
                  <Card key={index} overflow="hidden" boxShadow="md" transition="all 0.3s" _hover={{ transform: 'scale(1.03)', boxShadow: 'xl' }}>
                    <Image src={photo.url} alt={`照片 ${index + 1}`} h="200px" objectFit="cover" />
                    <CardFooter flexDir="column" p={4}>
                      <Text fontSize="sm" color="gray.600" mb={2}>
                        {photo.upload_time ? new Date(photo.upload_time).toLocaleString('zh-HK') : '未知時間'}
                      </Text>
                      <Badge mt={2} colorScheme="blue">
                        辨識人臉：{photo.face_count || 0} 張
                      </Badge>
                      <Button
                        mt={3}
                        size="sm"
                        colorScheme="red"
                        variant="outline"
                        leftIcon={<DeleteIcon />}
                        onClick={() => alert('刪除功能待後端實作')}
                      >
                        刪除
                      </Button>
                    </CardFooter>
                  </Card>
                ))}
              </SimpleGrid>
            )}
          </CardBody>
        </Card>
      </Box>
    </Box>
  );
}