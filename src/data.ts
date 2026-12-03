export type Link = { label: string; href: string }
export type Image = { src: string; alt: string; width: number; height: number }
export type NewsItem = { date: string; text: string; venue: string; link?: Link; archived: boolean }
export type Topic = 'anomaly-detection' | 'generation'
export type Paper = {
  id: string
  title: string
  titleHref: string
  venue: string
  authors: string[]
  role: 'first-author' | 'co-author'
  tags: Topic[]
  archived: boolean
  links: Link[]
  figure: Image & { href: string }
}
export type Award = { date: string; title: string; college?: string; original?: string }

export const profile = {
  "name": "Yuxuan Lin",
  "nameZh": "林堉炫",
  "position": "Ph.D. Student · Fudan University",
  "affiliation": "College of Computer Science and Artificial Intelligence",
  "research": [
    "Computer Vision",
    "Multimodal Learning",
    "Embodied AI"
  ],
  "advisor": {
    "label": "Wenqiang Zhang",
    "href": "https://www.fudanroilab.com/"
  },
  "biographyBeforeAdvisor": "I am advised by Prof. ",
  "biographyAfterAdvisor": " in the integrated M.S.–Ph.D. program and expect to graduate in 2029. I received my bachelor’s degree from East China University of Science and Technology in 2024.",
  "portrait": {
    "src": "/assets/img/portrait.png",
    "alt": "Portrait of Yuxuan Lin",
    "width": 1073,
    "height": 1465
  },
  "contacts": [
    {
      "label": "Email",
      "href": "mailto:yxlin26@m.fudan.edu.cn"
    },
    {
      "label": "Google Scholar",
      "href": "https://scholar.google.com/citations?user=B1l2I04AAAAJ&hl=zh-CN"
    },
    {
      "label": "GitHub",
      "href": "https://github.com/Sunny5250"
    }
  ]
}

export const news: NewsItem[] = [
  {
    "date": "2026-08",
    "text": "Our T2ER benchmark has been accepted by",
    "venue": "EMNLP 2026 (Main)",
    "archived": false,
    "link": {
      "label": "T2ER",
      "href": "#publication-yan2026t2er"
    }
  },
  {
    "date": "2025-11",
    "text": "Two papers have been accepted by",
    "venue": "AAAI 2026",
    "archived": false
  },
  {
    "date": "2025-03",
    "text": "Our IAD Survey has been accepted by",
    "venue": "Information Fusion, 2025",
    "archived": false,
    "link": {
      "label": "IAD Survey",
      "href": "#publication-lin2025survey"
    }
  },
  {
    "date": "2025-01",
    "text": "One paper has been accepted by",
    "venue": "ICRA 2025",
    "archived": false
  },
  {
    "date": "2024-07",
    "text": "One paper has been accepted by",
    "venue": "ACM MM 2024",
    "archived": true
  },
  {
    "date": "2024-07",
    "text": "One paper has been accepted by",
    "venue": "ECCV 2024",
    "archived": true
  },
  {
    "date": "2024-04",
    "text": "One paper has been accepted by",
    "venue": "IJCAI 2024",
    "archived": true
  }
]

export const papers: Paper[] = [
  {
    "id": "publication-lin2026commonality",
    "title": "Commonality in Few: Few-Shot Multimodal Anomaly Detection via Hypergraph-Enhanced Memory",
    "titleHref": "https://ojs.aaai.org/index.php/AAAI/article/view/37636",
    "venue": "AAAI 2026",
    "authors": [
      "Yuxuan Lin",
      "Hanjing Yan",
      "Xuan Tong",
      "Yang Chang",
      "Huanzhen Wang",
      "Ziheng Zhou",
      "Shuyong Gao",
      "Yan Wang",
      "Wenqiang Zhang"
    ],
    "role": "first-author",
    "tags": [
      "anomaly-detection"
    ],
    "archived": false,
    "links": [
      {
        "label": "Paper",
        "href": "https://ojs.aaai.org/index.php/AAAI/article/view/37636"
      },
      {
        "label": "arXiv",
        "href": "https://arxiv.org/abs/2511.05966"
      },
      {
        "label": "PDF",
        "href": "https://ojs.aaai.org/index.php/AAAI/article/download/37636/41598"
      },
      {
        "label": "Code",
        "href": "https://github.com/Sunny5250/CIF"
      }
    ],
    "figure": {
      "src": "/assets/img/publication_preview/lin2026commonality.png",
      "alt": "Figure 1 of Commonality in Few: complete comparison of PatchCore, GraphCore, and CIF memory-based anomaly detection",
      "width": 1810,
      "height": 664,
      "href": "/assets/img/publication_preview/lin2026commonality.png"
    }
  },
  {
    "id": "publication-lin2025survey",
    "title": "A survey on RGB, 3D, and multimodal approaches for unsupervised industrial image anomaly detection",
    "titleHref": "https://www.sciencedirect.com/science/article/pii/S156625352500212X",
    "venue": "Information Fusion, 2025",
    "authors": [
      "Yuxuan Lin",
      "Yang Chang",
      "Xuan Tong",
      "Jiawen Yu",
      "Antonio Liotta",
      "Guofan Huang",
      "Wei Song",
      "Deyu Zeng",
      "Zongze Wu",
      "Yan Wang",
      "Wenqiang Zhang"
    ],
    "role": "first-author",
    "tags": [
      "anomaly-detection"
    ],
    "archived": false,
    "links": [
      {
        "label": "Paper",
        "href": "https://www.sciencedirect.com/science/article/pii/S156625352500212X"
      },
      {
        "label": "arXiv",
        "href": "https://arxiv.org/abs/2410.21982"
      },
      {
        "label": "PDF",
        "href": "https://arxiv.org/pdf/2410.21982"
      },
      {
        "label": "Code",
        "href": "https://github.com/Sunny5250/Awesome-Multi-Setting-UIAD"
      }
    ],
    "figure": {
      "src": "/assets/img/publication_preview/lin2025survey.png",
      "alt": "Figure 1 of the industrial anomaly-detection survey: RGB, 3D, and multimodal examples with the complete training and inference pipeline",
      "width": 1912,
      "height": 706,
      "href": "/assets/img/publication_preview/lin2025survey.png"
    }
  },
  {
    "id": "publication-yan2026t2er",
    "title": "T2ER: A Chinese Benchmark for Text-to-Executable-Rule Generation in Medical Insurance",
    "titleHref": "https://aclanthology.org/2026.emnlp-main.2165/",
    "venue": "EMNLP 2026 (Main)",
    "authors": [
      "Hanjing Yan",
      "Rubin Li",
      "Yuxuan Lin",
      "Siyi Zhu",
      "Yuxiang Wang",
      "Guangya Yu",
      "Yuxiang Chu",
      "Yongqi Fan",
      "Yinan Wu",
      "Bao Wei",
      "Weiyan Zhang",
      "Tong Ruan"
    ],
    "role": "co-author",
    "tags": [
      "generation"
    ],
    "archived": false,
    "links": [
      {
        "label": "Paper",
        "href": "https://aclanthology.org/2026.emnlp-main.2165/"
      },
      {
        "label": "PDF",
        "href": "https://aclanthology.org/2026.emnlp-main.2165.pdf"
      },
      {
        "label": "Code",
        "href": "https://github.com/YHJ1223/T2ER"
      }
    ],
    "figure": {
      "src": "/assets/img/publication_preview/yan2026t2er-preview.webp",
      "alt": "T2ER benchmark overview: function bank construction, rule annotation, patient case synthesis, and a data example",
      "width": 960,
      "height": 507,
      "href": "/assets/img/publication_preview/yan2026t2er.svg"
    }
  },
  {
    "id": "publication-tong2026cadiff",
    "title": "CADiff: Context-Aware Diffusion for Controllable Anomaly Generation in Anomaly Detection",
    "titleHref": "https://ojs.aaai.org/index.php/AAAI/article/view/37917",
    "venue": "AAAI 2026",
    "authors": [
      "Xuan Tong",
      "Yuxuan Lin",
      "Junxiong Lin",
      "Xinji Mai",
      "Haoran Wang",
      "Zeng Tao",
      "Yang Yao",
      "Ruofan Wang",
      "Wenqiang Zhang"
    ],
    "role": "co-author",
    "tags": [
      "anomaly-detection",
      "generation"
    ],
    "archived": false,
    "links": [
      {
        "label": "Paper",
        "href": "https://ojs.aaai.org/index.php/AAAI/article/view/37917"
      },
      {
        "label": "PDF",
        "href": "https://ojs.aaai.org/index.php/AAAI/article/download/37917/41879"
      }
    ],
    "figure": {
      "src": "/assets/img/publication_preview/tong2026cadiff.png",
      "alt": "Figure 1 of CADiff: generated-anomaly examples, attention maps, and combined-anomaly comparisons across all figure panels",
      "width": 2144,
      "height": 808,
      "href": "/assets/img/publication_preview/tong2026cadiff.png"
    }
  },
  {
    "id": "publication-tong2025component",
    "title": "Component-Aware Unsupervised Logical Anomaly Generation for Industrial Anomaly Detection",
    "titleHref": "https://ieeexplore.ieee.org/document/11127296/",
    "venue": "ICRA 2025",
    "authors": [
      "Xuan Tong",
      "Yang Chang",
      "Qing Zhao",
      "Jiawen Yu",
      "Boyang Wang",
      "Junxiong Lin",
      "Yuxuan Lin",
      "Xinji Mai",
      "Haoran Wang",
      "Zeng Tao",
      "Yan Wang",
      "Wenqiang Zhang"
    ],
    "role": "co-author",
    "tags": [
      "anomaly-detection",
      "generation"
    ],
    "archived": false,
    "links": [
      {
        "label": "Paper",
        "href": "https://ieeexplore.ieee.org/document/11127296/"
      },
      {
        "label": "arXiv",
        "href": "https://arxiv.org/abs/2502.11712"
      },
      {
        "label": "PDF",
        "href": "https://arxiv.org/pdf/2502.11712"
      }
    ],
    "figure": {
      "src": "/assets/img/publication_preview/tong2025component.png",
      "alt": "Figure 1 of Component-Aware Unsupervised Logical Anomaly Generation: complete comparison of CutPaste, DFMGAN/Anodiff, and ComGEN examples and architectures",
      "width": 1638,
      "height": 1146,
      "href": "/assets/img/publication_preview/tong2025component.png"
    }
  },
  {
    "id": "publication-lin2025adaptive",
    "title": "Adaptive Multi-modal Fusion of Spatially Variant Kernel Refinement with Diffusion Model for Blind Image Super-Resolution",
    "titleHref": "https://link.springer.com/chapter/10.1007/978-3-031-72943-0_21",
    "venue": "ECCV 2024",
    "authors": [
      "Junxiong Lin",
      "Yan Wang",
      "Zeng Tao",
      "Boyang Wang",
      "Qing Zhao",
      "Haorang Wang",
      "Xuan Tong",
      "Xinji Mai",
      "Yuxuan Lin",
      "Wei Song",
      "Jiawen Yu",
      "Shaoqi Yan",
      "Wenqiang Zhang"
    ],
    "role": "co-author",
    "tags": [
      "generation"
    ],
    "archived": true,
    "links": [
      {
        "label": "Paper",
        "href": "https://link.springer.com/chapter/10.1007/978-3-031-72943-0_21"
      },
      {
        "label": "arXiv",
        "href": "https://arxiv.org/abs/2403.05808"
      },
      {
        "label": "PDF",
        "href": "https://arxiv.org/pdf/2403.05808"
      }
    ],
    "figure": {
      "src": "/assets/img/publication_preview/lin2025adaptive.png",
      "alt": "Figure 1: DRealSR visual comparison showing the HR street image and LR, SwinIR, MANet, HAT, RealESRGAN, DASR, ResShift, and SSR detail crops",
      "width": 1494,
      "height": 898,
      "href": "/assets/img/publication_preview/lin2025adaptive.png"
    }
  },
  {
    "id": "publication-lin2024suppressing",
    "title": "Suppressing Uncertainties in Degradation Estimation for Blind Super-Resolution",
    "titleHref": "https://dl.acm.org/doi/10.1145/3664647.3681439",
    "venue": "ACM MM 2024",
    "authors": [
      "Junxiong Lin",
      "Zen Tao",
      "Xuan Tong",
      "Xinji Mai",
      "Haoran Wang",
      "Boyang Wang",
      "Yan Wang",
      "Qing Zhao",
      "Jiawen Yu",
      "Yuxuan Lin",
      "Shaoqi Yan",
      "Shuyong Gao",
      "Wenqiang Zhang"
    ],
    "role": "co-author",
    "tags": [],
    "archived": true,
    "links": [
      {
        "label": "Paper",
        "href": "https://dl.acm.org/doi/10.1145/3664647.3681439"
      },
      {
        "label": "arXiv",
        "href": "https://arxiv.org/abs/2406.16459"
      },
      {
        "label": "PDF",
        "href": "https://arxiv.org/pdf/2406.16459"
      }
    ],
    "figure": {
      "src": "/assets/img/publication_preview/lin2024suppressing.png",
      "alt": "Figure 1: degradation estimation stability comparison for DASR, KDSR, and USR, with the complete 3D scatter plot and linked 2D variance plot",
      "width": 2116,
      "height": 1184,
      "href": "/assets/img/publication_preview/lin2024suppressing.png"
    }
  },
  {
    "id": "publication-zhao2024mixed",
    "title": "Mixed noise-guided mutual constraint framework for unsupervised anomaly detection in smart industries",
    "titleHref": "https://www.sciencedirect.com/science/article/pii/S0140366423004723",
    "venue": "Computer Communications, 2024",
    "authors": [
      "Qing Zhao",
      "Yan Wang",
      "Yuxuan Lin",
      "Shaoqi Yan",
      "Wei Song",
      "Boyang Wang",
      "Jun Huang",
      "Yang Chang",
      "Lizhe Qi",
      "Wenqiang Zhang"
    ],
    "role": "co-author",
    "tags": [
      "anomaly-detection"
    ],
    "archived": true,
    "links": [
      {
        "label": "Paper",
        "href": "https://www.sciencedirect.com/science/article/pii/S0140366423004723"
      }
    ],
    "figure": {
      "src": "/assets/img/publication_preview/zhao2024mixed.png",
      "alt": "Figure 1 of Mixed Noise: mixed-noise synthesis, student-teacher mutual constraint, and anomaly localization framework",
      "width": 1562,
      "height": 498,
      "href": "/assets/img/publication_preview/zhao2024mixed.png"
    }
  },
  {
    "id": "publication-chang2024fduad",
    "title": "FD-UAD: Unsupervised Anomaly Detection Platform Based on Defect Autonomous Imaging and Enhancement",
    "titleHref": "https://www.ijcai.org/proceedings/2024/993",
    "venue": "IJCAI 2024",
    "authors": [
      "Yang Chang",
      "Yuxuan Lin",
      "Boyang Wang",
      "Qing Zhao",
      "Yan Wang",
      "Wenqiang Zhang"
    ],
    "role": "co-author",
    "tags": [
      "anomaly-detection"
    ],
    "archived": true,
    "links": [
      {
        "label": "Paper",
        "href": "https://www.ijcai.org/proceedings/2024/993"
      },
      {
        "label": "PDF",
        "href": "https://www.ijcai.org/proceedings/2024/0993.pdf"
      },
      {
        "label": "Code",
        "href": "https://github.com/yangchangcy/IJCAI2024_FD-UAD"
      }
    ],
    "figure": {
      "src": "/assets/img/publication_preview/chang2024fduad.png",
      "alt": "Figure 1 of FD-UAD: complete factory platform, multi-sensor imaging software, and solid, liquid, and infrared camera group",
      "width": 360,
      "height": 260,
      "href": "/assets/img/publication_preview/chang2024fduad.png"
    }
  }
]

export const education = [
  {
    "name": "Fudan University",
    "href": "https://www.fudan.edu.cn/",
    "logo": {
      "src": "/assets/img/education/1024px-Fudan_University_Logo.svg.png",
      "alt": "Fudan University logo",
      "width": 1026,
      "height": 1024
    },
    "departments": [
      {
        "label": "College of Computer Science and Artificial Intelligence",
        "href": "https://cs.fudan.edu.cn"
      }
    ],
    "stages": [
      {
        "program": "Ph.D. in Computer Science and Technology (Artificial Intelligence)",
        "period": "2026-09 – Present"
      },
      {
        "program": "Master in Electronic Information (Artificial Intelligence)",
        "period": "2024-09 – 2026-06"
      }
    ]
  },
  {
    "name": "East China University of Science and Technology",
    "href": "https://www.ecust.edu.cn/",
    "logo": {
      "src": "/assets/img/education/1024px-ECUST_New_Logo.png",
      "alt": "East China University of Science and Technology logo",
      "width": 1024,
      "height": 1024
    },
    "departments": [
      {
        "label": "School of Information Science and Engineering",
        "href": "https://cise.ecust.edu.cn"
      },
      {
        "label": "School of Mechanical and Power Engineering",
        "href": "https://mech.ecust.edu.cn"
      }
    ],
    "stages": [
      {
        "program": "Bachelor in Intelligence and Robotics",
        "period": "2020-09 – 2024-06"
      }
    ]
  }
]

export const awards: { institution: string; items: Award[] }[] = [
  {
    "institution": "Fudan University",
    "items": [
      {
        "date": "2025-10",
        "title": "Bode Scholarship",
        "college": "College of Computer Science and Artificial Intelligence",
        "original": "复旦大学计算与智能创新学院 · 博德奖学金"
      }
    ]
  },
  {
    "institution": "East China University of Science and Technology",
    "items": [
      {
        "date": "2024-06",
        "title": "Outstanding Graduate"
      },
      {
        "date": "2024-06",
        "title": "Outstanding Undergraduate Thesis"
      },
      {
        "date": "2023-11",
        "title": "Academic Excellence Scholarship (2022–2023)"
      },
      {
        "date": "2022-11",
        "title": "Academic Excellence Scholarship (2021–2022)"
      }
    ]
  }
]

export const service = {
  "role": "Conference Reviewer",
  "entries": [
    "ICLR 2027"
  ]
}
