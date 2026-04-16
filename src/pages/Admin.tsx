import { useState, useEffect } from 'react';
import { motion } from 'motion/react';
import { Link, useSearchParams } from 'react-router-dom';

// 模拟管理员认证状态
const isAdmin = true; // 在实际项目中，这里应该是从认证系统获取的

const projectData = [
  { id: 1, title: '短视频' },
  { id: 2, title: '宣传视频' },
  { id: 3, title: '商业摄影' },
  { id: 4, title: '人像摄影' },
  { id: 5, title: '文字编辑' },
  { id: 6, title: '合作品牌' },
];

export default function Admin() {
  const [searchParams] = useSearchParams();

  // 检查是否为管理员
  useEffect(() => {
    if (!isAdmin) {
      // 非管理员重定向到首页
      window.location.href = '/';
    }
  }, []);

  // 从URL参数中获取projectId
  const [selectedProject, setSelectedProject] = useState<number>(() => {
    const projectId = searchParams.get('projectId');
    return projectId ? parseInt(projectId) : 1;
  });

  // 状态管理
  const [uploadedVideos, setUploadedVideos] = useState<any[]>([]);
  const [uploadedAlbums, setUploadedAlbums] = useState<any[]>([]);
  const [showUploadForm, setShowUploadForm] = useState<boolean>(false);
  const [showAlbumForm, setShowAlbumForm] = useState<boolean>(false);
  const [currentFiles, setCurrentFiles] = useState<any[]>([]);
  const [selectedCategories, setSelectedCategories] = useState<string[]>([]);
  const [albumTitle, setAlbumTitle] = useState<string>('');
  const [isUploading, setIsUploading] = useState<boolean>(false);
  const [uploadProgress, setUploadProgress] = useState<number>(0);
  const [filePreview, setFilePreview] = useState<string | null>(null);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [fileContent, setFileContent] = useState<string | null>(null);

  // 处理文件选择
  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = Array.from(e.target.files || []);
    if (files.length > 0) {
      setErrorMessage(null);
      setFilePreview(null);
      setFileContent(null);
      
      // 检查文件大小
      const maxSize = 10 * 1024 * 1024; // 10MB
      for (const file of files) {
        if (file.size > maxSize) {
          setErrorMessage(`文件 ${file.name} 超过10MB限制`);
          return;
        }
      }
      
      // 检查是否为商业摄影或人像摄影
      if (selectedProject === 3 || selectedProject === 4) {
        // 多文件上传，创建相册
        setCurrentFiles(files);
        setAlbumTitle(files[0].name.replace(/\.[^/.]+$/, ''));
        setSelectedCategories([]);
        setShowAlbumForm(true);
      } else {
        // 单文件上传
        const file = files[0];
        setCurrentFiles([file]);
        setAlbumTitle(file.name);
        setSelectedCategories([]);
        
        // 生成文件预览
        if (file.type.startsWith('image/')) {
          const reader = new FileReader();
          reader.onload = (e) => {
            setFilePreview(e.target?.result as string);
          };
          reader.readAsDataURL(file);
        } else if (file.type === 'text/plain' || file.name.endsWith('.txt') || 
                   file.name.endsWith('.md') || file.name.endsWith('.docx') || 
                   file.name.endsWith('.doc')) {
          // 对于文字文件，尝试读取内容
          const reader = new FileReader();
          reader.onload = (e) => {
            setFileContent(e.target?.result as string);
          };
          reader.readAsText(file);
          // 为文字文件生成默认预览
          setFilePreview(`https://picsum.photos/400/225?random=${Date.now()}`);
        } else {
          // 其他文件类型
          setFilePreview(`https://picsum.photos/400/225?random=${Date.now()}`);
        }
        
        setShowUploadForm(true);
      }
    }
  };

  // 处理分类选择
  const handleCategoryToggle = (categoryId: string) => {
    setSelectedCategories(prev => {
      if (prev.includes(categoryId)) {
        return prev.filter(id => id !== categoryId);
      } else {
        return [...prev, categoryId];
      }
    });
  };

  // 处理文件上传
  const handleUpload = () => {
    if (currentFiles.length === 0 || selectedCategories.length === 0) return;

    setIsUploading(true);
    setUploadProgress(0);

    // 模拟上传过程，添加进度显示
    let progress = 0;
    const interval = setInterval(() => {
      progress += 10;
      setUploadProgress(progress);
      if (progress >= 100) {
        clearInterval(interval);
        
        // 生成缩略图
        const thumbnail = filePreview || `https://picsum.photos/400/225?random=${Date.now()}`;

        // 创建新文件对象
        const newFile = {
          id: Date.now(),
          title: albumTitle,
          thumbnail,
          categories: selectedCategories,
          file: currentFiles[0],
          content: fileContent
        };

        // 添加到上传文件列表
        setUploadedVideos(prev => [...prev, newFile]);

        // 重置表单
        setCurrentFiles([]);
        setAlbumTitle('');
        setSelectedCategories([]);
        setShowUploadForm(false);
        setIsUploading(false);
        setUploadProgress(0);
        setFilePreview(null);
        setFileContent(null);

        // 显示上传成功提示
        alert('文件上传成功！');
      }
    }, 150);
  };

  // 处理相册上传
  const handleAlbumUpload = () => {
    if (currentFiles.length === 0 || selectedCategories.length === 0) return;

    setIsUploading(true);

    // 模拟上传过程
    setTimeout(() => {
      // 生成相册缩略图（使用第一张图片）
      const thumbnail = `https://picsum.photos/400/225?random=${Date.now()}`;

      // 创建新相册对象
      const newAlbum = {
        id: Date.now(),
        title: albumTitle,
        thumbnail,
        categories: selectedCategories,
        files: currentFiles,
        count: currentFiles.length
      };

      // 添加到上传相册列表
      setUploadedAlbums(prev => [...prev, newAlbum]);

      // 重置表单
      setCurrentFiles([]);
      setAlbumTitle('');
      setSelectedCategories([]);
      setShowAlbumForm(false);
      setIsUploading(false);

      // 显示上传成功提示
      alert(`相册上传成功！共 ${currentFiles.length} 张照片`);
    }, 1500);
  };

  // 处理文件删除
  const handleDelete = (id: number, type: 'video' | 'album') => {
    if (window.confirm('确定要删除这个作品吗？')) {
      if (type === 'video') {
        setUploadedVideos(prev => prev.filter(video => video.id !== id));
      } else {
        setUploadedAlbums(prev => prev.filter(album => album.id !== id));
      }
      alert('删除成功！');
    }
  };

  // 获取当前项目的分类
  const getCurrentProjectCategories = () => {
    const project = projectData.find(p => p.id === selectedProject);
    if (!project) return [];
    
    // 根据项目ID返回对应的分类
    switch (selectedProject) {
      case 1:
        return [
          { id: 'knowledge', name: '知识科普' },
          { id: 'promotion', name: '宣传推广' },
          { id: 'entertainment', name: '娱乐搞笑' },
          { id: 'creative', name: '创意混剪' }
        ];
      case 2:
        return [
          { id: 'brand', name: '品牌宣传' },
          { id: 'product', name: '产品介绍' },
          { id: 'event', name: '活动记录' },
          { id: 'corporate', name: '企业形象' }
        ];
      case 3:
        return [
          { id: 'product', name: '产品摄影' },
          { id: 'environment', name: '环境摄影' },
          { id: 'event', name: '活动摄影' },
          { id: 'commercial', name: '商业广告' }
        ];
      case 4:
        return [
          { id: 'portrait', name: '肖像摄影' },
          { id: 'personal', name: '个人写真' },
          { id: 'artistic', name: '艺术人像' },
          { id: 'family', name: '家庭摄影' }
        ];
      case 5:
        return [
          { id: 'shortvideo', name: '短视频脚本' },
          { id: 'promotion', name: '宣传视频脚本' },
          { id: 'advertisement', name: '剧情创作' },
          { id: 'story', name: '文章写作' }
        ];
      case 6:
        return [
          { id: 'copywriting', name: '品牌合作' },
          { id: 'content', name: '项目案例' },
          { id: 'script', name: '行业分类' },
          { id: 'article', name: '成果展示' }
        ];
      default:
        return [];
    }
  };

  return (
    <div className="min-h-screen pt-40 pb-fluid-section px-fluid-container relative z-10">
      <div className="max-w-[1200px] mx-auto">
        <motion.div 
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="mb-12"
        >
          <Link 
            to="/" 
            className="inline-block text-zinc-400 text-fluid-body mb-4 hover:text-zinc-300 transition-colors"
          >
            ← 返回首页
          </Link>
          <h1 className="text-fluid-h1 mb-8">管理员中心</h1>
        </motion.div>

        <motion.div 
          initial={{ opacity: 0, y: 50 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.2 }}
          className="mb-12"
        >
          <div className="bg-zinc-900/50 backdrop-blur-sm rounded-3xl border border-white/5 p-8">
            <h2 className="text-fluid-h3 mb-6">选择项目</h2>
            <div className="flex flex-wrap gap-4 mb-8">
              {projectData.map((project) => (
                <motion.button
                  key={project.id}
                  onClick={() => setSelectedProject(project.id)}
                  className={`px-6 py-3 rounded-full text-fluid-body font-medium transition-all ${selectedProject === project.id ? 'bg-white text-zinc-900' : 'bg-zinc-800 text-zinc-300 hover:bg-zinc-700'}`}
                  whileHover={{ scale: 1.05 }}
                  whileTap={{ scale: 0.95 }}
                >
                  {project.title}
                </motion.button>
              ))}
            </div>

            {/* 错误提示 */}
            {errorMessage && (
              <div className="mt-8 p-4 bg-red-900/30 border border-red-500/30 rounded-lg">
                <p className="text-red-400 text-fluid-body">{errorMessage}</p>
              </div>
            )}
            
            {/* 上传作品表单 */}
            {showUploadForm && (
              <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.3 }}
                className="mt-8 p-6 bg-zinc-800/50 rounded-xl"
              >
                <h3 className="text-fluid-h4 mb-4">作品信息</h3>
                <div className="space-y-4">
                  <div>
                    <label className="block text-zinc-300 text-fluid-body mb-2">作品标题</label>
                    <input
                      type="text"
                      value={albumTitle}
                      onChange={(e) => setAlbumTitle(e.target.value)}
                      className="w-full px-4 py-2 bg-zinc-700 text-white rounded-lg focus:outline-none focus:ring-2 focus:ring-white/50"
                      placeholder="请输入作品标题"
                    />
                  </div>
                  
                  {/* 文件预览 */}
                  {filePreview && (
                    <div>
                      <label className="block text-zinc-300 text-fluid-body mb-2">文件预览</label>
                      <div className="bg-zinc-700 rounded-lg p-4">
                        <img 
                          src={filePreview} 
                          alt="文件预览" 
                          className="w-full max-h-48 object-contain"
                        />
                      </div>
                    </div>
                  )}
                  
                  {/* 文字内容预览 */}
                  {fileContent && (
                    <div>
                      <label className="block text-zinc-300 text-fluid-body mb-2">内容预览</label>
                      <div className="bg-zinc-700 rounded-lg p-4 max-h-48 overflow-y-auto">
                        <pre className="text-zinc-300 text-sm whitespace-pre-wrap">{fileContent.substring(0, 500)}{fileContent.length > 500 ? '...' : ''}</pre>
                      </div>
                    </div>
                  )}
                  
                  <div>
                    <label className="block text-zinc-300 text-fluid-body mb-2">选择分类</label>
                    <div className="flex flex-wrap gap-2">
                      {getCurrentProjectCategories().map((category) => (
                        <motion.button
                          key={category.id}
                          onClick={() => handleCategoryToggle(category.id)}
                          className={`px-4 py-2 rounded-full text-fluid-body font-medium transition-all ${selectedCategories.includes(category.id) ? 'bg-white text-zinc-900' : 'bg-zinc-700 text-zinc-300 hover:bg-zinc-600'}`}
                          whileHover={{ scale: 1.05 }}
                          whileTap={{ scale: 0.95 }}
                        >
                          {category.name}
                        </motion.button>
                      ))}
                    </div>
                  </div>
                  
                  {/* 上传进度 */}
                  {isUploading && (
                    <div>
                      <label className="block text-zinc-300 text-fluid-body mb-2">上传进度</label>
                      <div className="w-full bg-zinc-700 rounded-full h-2.5">
                        <div 
                          className="bg-white h-2.5 rounded-full transition-all duration-300" 
                          style={{ width: `${uploadProgress}%` }}
                        ></div>
                      </div>
                      <p className="text-zinc-400 text-sm mt-1">{uploadProgress}%</p>
                    </div>
                  )}
                  
                  <div className="flex gap-4">
                    <motion.button
                      onClick={handleUpload}
                      disabled={isUploading || selectedCategories.length === 0}
                      className={`flex-1 px-6 py-3 rounded-lg text-fluid-body font-medium transition-all ${isUploading ? 'bg-zinc-600 cursor-not-allowed' : 'bg-white text-zinc-900 hover:bg-zinc-100'}`}
                      whileHover={!isUploading ? { scale: 1.02 } : {}}
                      whileTap={!isUploading ? { scale: 0.98 } : {}}
                    >
                      {isUploading ? '上传中...' : '确认上传'}
                    </motion.button>
                    <motion.button
                      onClick={() => {
                        setShowUploadForm(false);
                        setFilePreview(null);
                        setFileContent(null);
                      }}
                      className="px-6 py-3 rounded-lg text-fluid-body font-medium bg-zinc-700 text-zinc-300 hover:bg-zinc-600 transition-all"
                      whileHover={{ scale: 1.02 }}
                      whileTap={{ scale: 0.98 }}
                    >
                      取消
                    </motion.button>
                  </div>
                </div>
              </motion.div>
            )}
            
            {/* 上传相册表单 */}
            {showAlbumForm && (
              <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.3 }}
                className="mt-8 p-6 bg-zinc-800/50 rounded-xl"
              >
                <h3 className="text-fluid-h4 mb-4">相册信息</h3>
                <div className="space-y-4">
                  <div>
                    <label className="block text-zinc-300 text-fluid-body mb-2">相册标题</label>
                    <input
                      type="text"
                      value={albumTitle}
                      onChange={(e) => setAlbumTitle(e.target.value)}
                      className="w-full px-4 py-2 bg-zinc-700 text-white rounded-lg focus:outline-none focus:ring-2 focus:ring-white/50"
                      placeholder="请输入相册标题"
                    />
                  </div>
                  <div>
                    <label className="block text-zinc-300 text-fluid-body mb-2">选择分类</label>
                    <div className="flex flex-wrap gap-2">
                      {getCurrentProjectCategories().map((category) => (
                        <motion.button
                          key={category.id}
                          onClick={() => handleCategoryToggle(category.id)}
                          className={`px-4 py-2 rounded-full text-fluid-body font-medium transition-all ${selectedCategories.includes(category.id) ? 'bg-white text-zinc-900' : 'bg-zinc-700 text-zinc-300 hover:bg-zinc-600'}`}
                          whileHover={{ scale: 1.05 }}
                          whileTap={{ scale: 0.95 }}
                        >
                          {category.name}
                        </motion.button>
                      ))}
                    </div>
                  </div>
                  <div>
                    <label className="block text-zinc-300 text-fluid-body mb-2">上传照片</label>
                    <div className="p-4 bg-zinc-700 rounded-lg">
                      <p className="text-zinc-400 text-sm">已选择 {currentFiles.length} 张照片</p>
                    </div>
                  </div>
                  <div className="flex gap-4">
                    <motion.button
                      onClick={handleAlbumUpload}
                      disabled={isUploading || selectedCategories.length === 0}
                      className={`flex-1 px-6 py-3 rounded-lg text-fluid-body font-medium transition-all ${isUploading ? 'bg-zinc-600 cursor-not-allowed' : 'bg-white text-zinc-900 hover:bg-zinc-100'}`}
                      whileHover={!isUploading ? { scale: 1.02 } : {}}
                      whileTap={!isUploading ? { scale: 0.98 } : {}}
                    >
                      {isUploading ? '上传中...' : '确认上传'}
                    </motion.button>
                    <motion.button
                      onClick={() => setShowAlbumForm(false)}
                      className="px-6 py-3 rounded-lg text-fluid-body font-medium bg-zinc-700 text-zinc-300 hover:bg-zinc-600 transition-all"
                      whileHover={{ scale: 1.02 }}
                      whileTap={{ scale: 0.98 }}
                    >
                      取消
                    </motion.button>
                  </div>
                </div>
              </motion.div>
            )}

            {/* 上传按钮 */}
            <div className="mt-8">
              <h3 className="text-fluid-h4 mb-4">上传作品</h3>
              <div className="flex flex-col gap-4">
                <div className="relative w-full max-w-md mx-auto">
                  <input 
                    type="file" 
                    id="file-upload" 
                    className="absolute inset-0 w-full h-full opacity-0 cursor-pointer"
                    accept="*/*"
                    onChange={handleFileChange}
                    multiple
                  />
                  <motion.div 
                    className="border-2 border-dashed border-white/20 rounded-xl p-12 flex items-center justify-center hover:border-white/40 transition-colors"
                    whileHover={{ rotate: 90 }}
                    transition={{ duration: 0.5 }}
                  >
                    <div className="text-center">
                      <div className="text-white text-4xl font-bold mb-4">+</div>
                      <p className="text-zinc-400 text-fluid-body">
                        点击或拖拽文件到此处上传
                      </p>
                    </div>
                  </motion.div>
                </div>
              </div>
            </div>
          </div>
        </motion.div>

        {/* 已上传作品 */}
        {(uploadedVideos.length > 0 || uploadedAlbums.length > 0) && (
          <motion.div 
            initial={{ opacity: 0, y: 50 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.3 }}
            className="mb-12"
          >
            <div className="bg-zinc-900/50 backdrop-blur-sm rounded-3xl border border-white/5 p-8">
              <h2 className="text-fluid-h3 mb-6">已上传作品</h2>
              
              {/* 视频作品 */}
              {uploadedVideos.length > 0 && (
                <div className="mb-8">
                  <h3 className="text-fluid-h4 mb-4">视频作品</h3>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    {uploadedVideos.map((video) => (
                      <motion.div
                        key={video.id}
                        initial={{ opacity: 0, y: 20 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ duration: 0.3 }}
                        className="bg-zinc-800/50 rounded-xl overflow-hidden group hover:bg-zinc-700/50 transition-colors"
                      >
                        {video.content ? (
                          // 文字作品展示
                          <div className="p-6">
                            <h4 className="text-white text-lg font-medium mb-3 leading-tight">{video.title}</h4>
                            <div className="text-zinc-300 text-sm leading-relaxed space-y-2 mb-4">
                              <p>{video.content.substring(0, 150)}{video.content.length > 150 ? '...' : ''}</p>
                            </div>
                            <div className="flex items-center justify-between">
                              <span className="text-zinc-400 text-xs">文字作品</span>
                              <button 
                                className="text-red-400 text-xs hover:text-red-300 transition-colors"
                                onClick={() => handleDelete(video.id, 'video')}
                              >
                                删除
                              </button>
                            </div>
                          </div>
                        ) : (
                          // 其他作品展示
                          <>
                            <div className="aspect-video overflow-hidden relative">
                              <img
                                src={video.thumbnail}
                                alt={video.title}
                                className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
                              />
                            </div>
                            <div className="p-4">
                              <h4 className="text-white text-fluid-body font-medium">{video.title}</h4>
                              <div className="flex items-center justify-between mt-2">
                                <span className="text-zinc-400 text-xs">视频作品</span>
                                <button 
                                  className="text-red-400 text-xs hover:text-red-300 transition-colors"
                                  onClick={() => handleDelete(video.id, 'video')}
                                >
                                  删除
                                </button>
                              </div>
                            </div>
                          </>
                        )}
                      </motion.div>
                    ))}
                  </div>
                </div>
              )}
              
              {/* 相册作品 */}
              {uploadedAlbums.length > 0 && (
                <div>
                  <h3 className="text-fluid-h4 mb-4">相册作品</h3>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    {uploadedAlbums.map((album) => (
                      <motion.div
                        key={album.id}
                        initial={{ opacity: 0, y: 20 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ duration: 0.3 }}
                        className="bg-zinc-800/50 rounded-xl overflow-hidden group hover:bg-zinc-700/50 transition-colors"
                      >
                        <div className="aspect-video overflow-hidden relative">
                          <img
                            src={album.thumbnail}
                            alt={album.title}
                            className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
                          />
                          <div className="absolute top-4 right-4 bg-zinc-900/80 backdrop-blur-sm rounded-full px-3 py-1 text-white text-sm flex items-center gap-1">
                            <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z" />
                            </svg>
                            {album.count} 张
                          </div>
                        </div>
                        <div className="p-4">
                          <h4 className="text-white text-fluid-body font-medium">{album.title}</h4>
                          <div className="flex items-center justify-between mt-2">
                            <span className="text-zinc-400 text-xs">相册</span>
                            <button 
                              className="text-red-400 text-xs hover:text-red-300 transition-colors"
                              onClick={() => handleDelete(album.id, 'album')}
                            >
                              删除
                            </button>
                          </div>
                        </div>
                      </motion.div>
                    ))}
                  </div>
                </div>
              )}
            </div>
          </motion.div>
        )}
      </div>
    </div>
  );
}
