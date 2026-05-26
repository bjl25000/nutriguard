/* ═══════════════════════════════════════════════
   NutriGuard 2.5 — Apple-Style Dietary AI Butler
   全家膳食AI管家 · 分龄定制 · 三色评级
   ═══════════════════════════════════════════════ */
(function() {
'use strict';

// ═══════════════════════════════════════════
//  SECTION 0: Constants & Configuration
// ═══════════════════════════════════════════
const STORAGE_KEY = 'nutriguard_v13';
const CUSTOM_FOODS_KEY = 'nutriguard_custom_foods_v2';
const AI_CONFIG_KEY = 'nutriguard_ai_config_v2';
const SETTINGS_KEY = 'nutriguard_settings_v2';

const DISEASE_CONFIG = {
  diabetes:{name:'糖尿病',icon:'🩸',color:'var(--blue)',maxAddedSugar:25,maxRefinedCarbs:150,targetFiber:30,giAwareFoods:['米饭150g','馒头','油条一根','方便面','年糕'],giSafeFoods:['糙米饭150g','燕麦粥','藜麦饭','全麦面包','紫薯','山药'],scoringWeight:{fiber:1.5,sugarPenalty:-10,carbBalance:1.3},aiContext:'需要严格控糖，偏好低GI食物，少量多餐。'},
  hypertension:{name:'高血压',icon:'💓',color:'var(--red)',maxSodium:1500,maxSaturatedFat:18,sodiumEquivalents:{'酱油1勺(15ml)':1200,'蚝油1勺(15ml)':800,'味精1g':400,'豆瓣酱1勺':600},highSodiumFoods:['红烧肉','毛血旺','水煮鱼','回锅肉','烤鸭','腊肉','香肠','咸菜','火腿','火锅底料','炸酱面','热干面'],scoringWeight:{sodiumPenalty:-12,saturatedFatPenalty:-8,potassiumBonus:5},aiContext:'严格控盐(<5g/天)，注意隐形盐(酱油、蚝油、味精)，多摄入富含钾的食物。'},
  hyperlipidemia:{name:'高血脂',icon:'🫀',color:'var(--orange)',maxSaturatedFat:15,maxCholesterol:200,maxFatPct:20,highCholesterolFoods:['蛋黄','动物内脏','鱿鱼','虾膏','蟹黄','鱼子','猪脑'],scoringWeight:{fatPenalty:-15,satFatPenalty:-10,fiberBonus:5},aiContext:'严格控油(<25g/天)，避免动物内脏和高胆固醇食物，增加膳食纤维。'},
  gout:{name:'痛风',icon:'🦶',color:'var(--purple)',maxPurineFoods:[],scoringWeight:{purinePenalty:-20,waterBonus:8},aiContext:'避免高嘌呤食物(内脏、海鲜、浓汤)，多饮水促进尿酸排泄。'},
  fattyLiver:{name:'脂肪肝',icon:'🫁',color:'var(--rating-yellow)',maxFructose:25,maxRefinedCarbs:120,fructoseFoods:['含糖饮料','果汁','月饼','蛋糕','糖果','蜜饯','果酱','甜点'],scoringWeight:{sugarPenalty:-12,refinedCarbPenalty:-10,proteinBonus:5},aiContext:'严格控糖，减少精制碳水，避免含糖饮料，增加优质蛋白。'}
};
const PURINE_LEVELS = {
  high:['动物内脏','沙丁鱼','凤尾鱼','鱼子','虾膏','蟹黄','浓肉汤','火锅汤底','酵母','鹅肝'],
  medium:['猪肉','牛肉','羊肉','鸡肉','鸭肉','鱼肉','虾','蟹','贝类','豆腐','香菇','豆类'],
  low:['鸡蛋','牛奶','奶酪','米饭','面条','面包','蔬菜','水果','坚果']
};

const FOOD_CATEGORIES = {
  all:'全部',staple:'主食',protein:'蛋白',vegetable:'蔬菜',fruit:'水果',drink:'饮品',snack:'零食'
};

const FOOD_CAT_MAP = {
  '煮鸡蛋':'protein','全麦面包':'staple','牛奶250ml':'drink','燕麦粥':'staple',
  '鸡胸肉150g':'protein','西兰花':'vegetable','米饭150g':'staple','糙米饭150g':'staple',
  '三文鱼100g':'protein','苹果':'fruit','红薯':'staple','豆腐':'protein',
  '虾仁100g':'protein','菠菜':'vegetable','山药':'vegetable','小米粥':'staple',
  '清蒸鲈鱼':'protein','紫薯':'staple','坚果30g':'snack','无糖豆浆':'drink',
  '馒头':'staple','饺子8个':'staple','包子2个':'staple','油条一根':'snack',
  '凉皮':'staple','西红柿炒蛋':'protein','宫保鸡丁':'protein','麻婆豆腐':'protein',
  '红烧肉':'protein','糖醋里脊':'protein','炒土豆丝':'vegetable','小笼包4个':'staple',
  '皮蛋瘦肉粥':'staple','牛油果':'fruit','希腊酸奶':'drink','藜麦饭':'staple',
  '秋葵':'vegetable','银耳羹':'drink','蒸南瓜':'vegetable',
  // 主食扩展
  '花卷':'staple','白粥':'staple','炒饭':'staple','粽子':'staple','汤圆5个':'staple',
  '年糕':'staple','烧饼':'staple','煎饼':'staple','肉夹馍':'staple','热干面':'staple',
  '炸酱面':'staple','阳春面':'staple','河粉':'staple','肠粉':'staple','米粉':'staple',
  '方便面':'staple','葱油饼':'staple','八宝粥':'staple',
  // 蛋白扩展
  '红烧牛肉':'protein','白切鸡':'protein','回锅肉':'protein','鱼香肉丝':'protein',
  '蒜蓉大虾':'protein','酸菜鱼':'protein','黄焖鸡':'protein','辣子鸡':'protein',
  '红烧排骨':'protein','糖醋排骨':'protein','粉蒸肉':'protein','东坡肉':'protein',
  '叉烧肉':'protein','可乐鸡翅':'protein','卤鸡腿':'protein','剁椒鱼头':'protein',
  '水煮鱼':'protein','烤鸭':'protein','盐焗鸡':'protein','酱牛肉':'protein',
  '孜然羊肉':'protein','京酱肉丝':'protein','毛血旺':'protein','梅菜扣肉':'protein',
  '清蒸鱼':'protein','烤乳鸽':'protein',
  // 蔬菜扩展
  '拍黄瓜':'vegetable','蒜蓉空心菜':'vegetable','蚝油生菜':'vegetable','干锅花菜':'vegetable',
  '地三鲜':'vegetable','醋溜白菜':'vegetable','香菇油菜':'vegetable','白灼菜心':'vegetable',
  '凉拌木耳':'vegetable','凉拌海带丝':'vegetable','清炒豆芽':'vegetable','虎皮青椒':'vegetable',
  '松仁玉米':'vegetable','蒜蓉茄子':'vegetable','酸辣土豆丝':'vegetable','上汤娃娃菜':'vegetable',
  '干煸四季豆':'vegetable',
  // 水果扩展
  '香蕉':'fruit','橙子':'fruit','葡萄200g':'fruit','西瓜300g':'fruit','草莓150g':'fruit',
  '猕猴桃':'fruit','梨':'fruit','桃子':'fruit','芒果':'fruit','柚子':'fruit',
  '樱桃100g':'fruit','火龙果':'fruit','蓝莓100g':'fruit','菠萝':'fruit','木瓜':'fruit',
  '哈密瓜':'fruit','石榴':'fruit',
  // 饮品扩展
  '豆浆':'drink','酸奶200ml':'drink','绿豆汤':'drink','酸梅汤':'drink',
  '柠檬水':'drink','椰汁':'drink','菊花茶':'drink','杏仁露':'drink',
  // 零食扩展
  '核桃30g':'snack','花生30g':'snack','红枣5颗':'snack','蛋挞':'snack',
  '月饼':'snack','绿豆糕':'snack','黑芝麻糊':'snack','藕粉':'snack',
  '双皮奶':'snack','龟苓膏':'snack'
};

const SPECIAL_SCENARIOS = [
  { id:'social',icon:'🍷',label:'应酬',cls:'social',
    prompt:'今晚有应酬饭局，请给出餐前防护建议和餐后修复饮食方案。' },
  { id:'overtime',icon:'🌙',label:'加班',cls:'overtime',
    prompt:'今晚需要加班到很晚，请推荐适合深夜的高蛋白低GI夜宵。' },
  { id:'menstrual',icon:'🌸',label:'经期',cls:'menstrual',
    prompt:'处于生理期，请推荐补铁、暖宫、缓解不适的食材和食谱。' },
  { id:'picky',icon:'👶',label:'挑食',cls:'picky',
    prompt:'家里有挑食的小朋友，请推荐趣味性强、营养均衡的儿童餐搭配方案。' }
];

const DIETARY_OPTIONS = [
  { id:'vegetarian',icon:'🥬',label:'蛋奶素' },
  { id:'vegan',icon:'🌱',label:'纯素' },
  { id:'halal',icon:'🕌',label:'清真' },
  { id:'nut_allergy',icon:'🥜',label:'坚果过敏' },
  { id:'lactose',icon:'🥛',label:'乳糖不耐' },
  { id:'gluten',icon:'🌾',label:'麸质过敏' }
];

const AI_PRESETS = [
  { name:'DeepSeek',icon:'🔵',endpoint:'https://api.deepseek.com/v1/chat/completions',model:'deepseek-chat',hint:'国产·高性价比·推荐' },
  { name:'OpenAI',icon:'🟢',endpoint:'https://api.openai.com/v1/chat/completions',model:'gpt-4o-mini',hint:'国际·兼容性强' },
  { name:'MiMo',icon:'🟠',endpoint:'https://api.minimax.chat/v1/text/chatcompletion_v2',model:'MiniMax-M2',hint:'国产·免费额度' },
  { name:'Gemini',icon:'💎',endpoint:'https://generativelanguage.googleapis.com/v1beta/openai/chat/completions',model:'gemini-2.0-flash',hint:'Google·多模态' },
  { name:'Claude',icon:'🟣',endpoint:'https://api.anthropic.com/v1/messages',model:'claude-sonnet-4-6',hint:'国际·长上下文' },
  { name:'Grok',icon:'⚡',endpoint:'https://api.x.ai/v1/chat/completions',model:'grok-3',hint:'xAI·实时信息' },
  { name:'GLM',icon:'🔷',endpoint:'https://open.bigmodel.cn/api/paas/v4/chat/completions',model:'glm-4-flash',hint:'智谱·国产大模型' },
  { name:'Moonshot',icon:'🌙',endpoint:'https://api.moonshot.cn/v1/chat/completions',model:'moonshot-v1-8k',hint:'月之暗面·长文本' },
  { name:'Qwen',icon:'🧡',endpoint:'https://dashscope.aliyuncs.com/compatible-mode/v1/chat/completions',model:'qwen-turbo',hint:'阿里·通义千问' },
  { name:'Custom',icon:'⚙️',endpoint:'',model:'',hint:'自定义API' }
];

// Local ingredient swap rules
const SWAP_RULES = {
  '红烧肉':['红烧鸡胸肉','红烧豆腐','清炖牛肉'],
  '糖醋里脊':['糖醋豆腐','糖醋鸡柳','清炒虾仁'],
  '油条一根':['全麦馒头','蒸红薯','燕麦饼'],
  '米饭150g':['糙米饭150g','藜麦饭','花椰菜米'],
  '馒头':['全麦馒头','紫薯','玉米'],
  '包子2个':['全麦包子','蒸饺','菜团子'],
  '饺子8个':['全麦饺子','蒸虾饺','素馅饺子'],
  '宫保鸡丁':['宫保豆腐','宫保虾仁','清炒鸡丁'],
  '麻婆豆腐':['清蒸豆腐','家常豆腐','豆腐蔬菜煲'],
  '方便面':['阳春面','米粉','荞麦面'],
  '炒饭':['糙米饭','藜麦饭','花椰菜炒饭'],
  '红烧排骨':['清炖排骨','红烧豆腐','蒸鸡胸'],
  '东坡肉':['红烧牛肉','酱牛肉','清炖牛腱'],
  '回锅肉':['回锅豆腐','蒜苔炒肉丝','青椒炒瘦肉'],
  '辣子鸡':['宫保鸡丁','清炒鸡丁','柠檬鸡丝'],
  '糖醋排骨':['糖醋豆腐','清蒸排骨','柠檬鸡胸'],
  '毛血旺':['水煮鱼','酸菜鱼','清汤火锅'],
  '梅菜扣肉':['粉蒸鸡胸','梅菜蒸豆腐','蒸瘦肉'],
  '粉蒸肉':['粉蒸鸡胸','粉蒸豆腐','蒸鱼片'],
  '炸酱面':['阳春面','杂酱荞麦面','凉拌面'],
  '热干面':['阳春面','荞麦面','凉拌米粉'],
  '葱油饼':['全麦饼','玉米饼','燕麦饼'],
  '月饼':['绿豆糕','山药糕','水果拼盘'],
  '蛋挞':['酸奶','水果沙拉','蒸蛋羹'],
  '可乐鸡翅':['卤鸡腿','白切鸡','清蒸鸡翅'],
  '烤鸭':['白切鸡','酱牛肉','清蒸鸭胸']
};

const FOOD_EXTENDED = {
  '红烧肉':{sodium:800,cholesterol:90,purineLevel:'medium',foodNature:'温'},
  '水煮鱼':{sodium:1200,cholesterol:70,purineLevel:'medium',foodNature:'热'},
  '毛血旺':{sodium:1500,cholesterol:120,purineLevel:'high',foodNature:'热'},
  '回锅肉':{sodium:900,cholesterol:85,purineLevel:'medium',foodNature:'温'},
  '烤鸭':{sodium:700,cholesterol:110,purineLevel:'medium',foodNature:'温'},
  '腊肉':{sodium:2000,cholesterol:95,purineLevel:'medium',foodNature:'温'},
  '香肠':{sodium:1800,cholesterol:80,purineLevel:'medium',foodNature:'温'},
  '火锅底料':{sodium:2000,cholesterol:50,purineLevel:'high',foodNature:'热'},
  '炸酱面':{sodium:1100,cholesterol:40,purineLevel:'medium',foodNature:'平'},
  '热干面':{sodium:900,cholesterol:30,purineLevel:'medium',foodNature:'平'},
  '煮鸡蛋':{sodium:70,cholesterol:185,purineLevel:'low',foodNature:'平'},
  '卤鸡腿':{sodium:600,cholesterol:80,purineLevel:'medium',foodNature:'温'},
  '酱牛肉':{sodium:800,cholesterol:70,purineLevel:'medium',foodNature:'温'},
  '清蒸鱼':{sodium:300,cholesterol:50,purineLevel:'medium',foodNature:'平'},
  '剁椒鱼头':{sodium:1000,cholesterol:80,purineLevel:'medium',foodNature:'热'},
  '东坡肉':{sodium:900,cholesterol:100,purineLevel:'medium',foodNature:'温'},
  '粉蒸肉':{sodium:800,cholesterol:85,purineLevel:'medium',foodNature:'温'},
  '糖醋排骨':{sodium:700,cholesterol:90,purineLevel:'medium',foodNature:'温'},
  '红烧排骨':{sodium:750,cholesterol:90,purineLevel:'medium',foodNature:'温'},
  '可乐鸡翅':{sodium:650,cholesterol:75,purineLevel:'medium',foodNature:'平'},
  '蒜蓉茄子':{sodium:400,cholesterol:0,purineLevel:'low',foodNature:'凉'},
  '凉拌木耳':{sodium:350,cholesterol:0,purineLevel:'low',foodNature:'凉'},
  '凉拌黄瓜':{sodium:300,cholesterol:0,purineLevel:'low',foodNature:'凉'},
  '醋溜白菜':{sodium:500,cholesterol:0,purineLevel:'low',foodNature:'凉'},
  '地三鲜':{sodium:550,cholesterol:0,purineLevel:'low',foodNature:'平'},
  '干锅花菜':{sodium:700,cholesterol:0,purineLevel:'low',foodNature:'热'},
  '蒜蓉空心菜':{sodium:350,cholesterol:0,purineLevel:'low',foodNature:'凉'},
  '白灼菜心':{sodium:250,cholesterol:0,purineLevel:'low',foodNature:'凉'},
  '清炒豆芽':{sodium:300,cholesterol:0,purineLevel:'low',foodNature:'凉'},
  '香菇油菜':{sodium:350,cholesterol:0,purineLevel:'low',foodNature:'平'},
  '豆浆':{sodium:20,cholesterol:0,purineLevel:'low',foodNature:'平'},
  '西柚':{sodium:0,cholesterol:0,purineLevel:'low',foodNature:'凉'},
  '香蕉':{sodium:0,cholesterol:0,purineLevel:'low',foodNature:'寒'},
  '绿茶':{sodium:0,cholesterol:0,purineLevel:'low',foodNature:'凉'}
};

// ═══════════════════════════════════════════
//  SECTION 0A2: TCM Constitution System
// ═══════════════════════════════════════════
const TCM_CONSTITUTIONS = {
  neutral:{name:'平和质',icon:'😊',desc:'阴阳气血调和，体态适中，面色润泽',suitable:['平','温','凉'],avoid:[],foods:['米饭','小米','鸡蛋','牛奶','苹果','葡萄','山药','红枣','莲子','银耳']},
  qi_deficient:{name:'气虚质',icon:'😮‍💨',desc:'元气不足，疲乏气短，易出汗',suitable:['温','平'],avoid:['寒','凉'],foods:['山药','红枣','小米','鸡肉','牛肉','黄芪','党参','糯米','南瓜','蜂蜜']},
  yang_deficient:{name:'阳虚质',icon:'🥶',desc:'阳气不足，畏寒怕冷，手足不温',suitable:['热','温'],avoid:['寒','凉'],foods:['羊肉','韭菜','核桃','生姜','桂圆','鹿茸','肉桂','虾','榴莲','荔枝']},
  yin_deficient:{name:'阴虚质',icon:'🥵',desc:'阴液亏少，口干咽燥，手足心热',suitable:['凉','寒'],avoid:['热','温'],foods:['银耳','百合','梨','鸭肉','甲鱼','枸杞','桑葚','莲藕','蜂蜜','豆腐']},
  phlegm_damp:{name:'痰湿质',icon:'😰',desc:'痰湿凝聚，形体肥胖，腹部肥满',suitable:['温','平'],avoid:['寒','凉'],foods:['薏米','红豆','冬瓜','白萝卜','陈皮','茯苓','荷叶','海带','山药','绿豆']},
  damp_heat:{name:'湿热质',icon:'😓',desc:'湿热内蕴，面垢油光，口苦口干',suitable:['寒','凉'],avoid:['热','温'],foods:['绿豆','冬瓜','苦瓜','薏米','莲藕','西瓜','黄瓜','芹菜','荷叶','菊花']},
  blood_stasis:{name:'血瘀质',icon:'😣',desc:'血行不畅，肤色晦暗，舌质紫暗',suitable:['温','平'],avoid:['寒'],foods:['山楂','黑豆','藕节','红酒适量','醋','玫瑰花','三七','丹参','黑木耳','茄子']},
  qi_stagnation:{name:'气郁质',icon:'😟',desc:'气机郁滞，神情抑郁，忧虑脆弱',suitable:['温','平'],avoid:['寒'],foods:['玫瑰花','佛手','橙子','柑橘','小麦','百合','合欢花','香蕉','小米','燕麦']},
  allergic:{name:'特禀质',icon:'🤧',desc:'先天失常，过敏体质，易喷嚏',suitable:['平'],avoid:['易过敏食物'],foods:['山药','黄芪','灵芝','红枣','蜂蜜','燕麦','糯米','小米','西兰花','苹果']}
};

const FOOD_NATURE = {
  '羊肉':'热','狗肉':'热','辣椒':'热','花椒':'热','肉桂':'热','生姜':'温','大蒜':'温',
  '洋葱':'温','韭菜':'温','核桃':'温','桂圆':'温','荔枝':'温','榴莲':'温','鸡肉':'温',
  '牛肉':'温','鹅肉':'温','鹿肉':'温','虾':'温','带鱼':'温','白酒':'热','芥末':'热',
  '米饭':'平','小米':'平','玉米':'平','土豆':'平','山药':'平','南瓜':'平','鸡蛋':'平',
  '牛奶':'平','鲤鱼':'平','银耳':'平','枸杞':'平','黑芝麻':'平','莲子':'平','芡实':'平',
  '梨':'凉','香蕉':'寒','西瓜':'寒','猕猴桃':'凉','柚子':'凉','草莓':'凉','苹果':'平',
  '黄瓜':'凉','番茄':'凉','冬瓜':'凉','苦瓜':'寒','芹菜':'凉','菠菜':'凉','莲藕':'凉',
  '绿豆':'寒','薏米':'凉','菊花':'凉','薄荷':'凉','金银花':'寒','绿茶':'凉','豆浆':'平',
  '豆腐':'凉','海带':'寒','螃蟹':'寒','田螺':'寒','柿子':'寒','芒果':'温','菠萝':'平'
};

// 24 Solar terms with approximate dates and dietary advice
const SOLAR_TERMS = [
  {name:'立春',month:2,day:4,advice:'宜食辛甘发散之品，如韭菜、香菜、春笋',emoji:'🌱'},
  {name:'雨水',month:2,day:19,advice:'宜健脾祛湿，薏米、山药、红枣',emoji:'🌧️'},
  {name:'惊蛰',month:3,day:6,advice:'宜清淡养肝，菠菜、芹菜、梨',emoji:'⚡'},
  {name:'春分',month:3,day:21,advice:'宜平衡阴阳，春笋、荠菜、草莓',emoji:'🌸'},
  {name:'清明',month:4,day:5,advice:'宜清补养肝，菊花、枸杞、桑葚',emoji:'🍃'},
  {name:'谷雨',month:4,day:20,advice:'宜祛湿健脾，薏米、茯苓、扁豆',emoji:'🌾'},
  {name:'立夏',month:5,day:6,advice:'宜清心泻火，苦瓜、莲子心、绿豆',emoji:'☀️'},
  {name:'小满',month:5,day:21,advice:'宜清热利湿，冬瓜、荷叶、赤小豆',emoji:'🌿'},
  {name:'芒种',month:6,day:6,advice:'宜生津止渴，酸梅汤、西瓜、黄瓜',emoji:'🌾'},
  {name:'夏至',month:6,day:21,advice:'宜清补养心，百合、莲子、酸枣仁',emoji:'🔥'},
  {name:'小暑',month:7,day:7,advice:'宜消暑化湿，绿豆汤、荷叶粥、苦瓜',emoji:'☀️'},
  {name:'大暑',month:7,day:23,advice:'宜清热解暑，冬瓜、菊花、薄荷',emoji:'🥵'},
  {name:'立秋',month:8,day:7,advice:'宜滋阴润燥，银耳、梨、蜂蜜',emoji:'🍂'},
  {name:'处暑',month:8,day:23,advice:'宜养阴清热，鸭肉、莲藕、百合',emoji:'🍃'},
  {name:'白露',month:9,day:8,advice:'宜润肺生津，梨、银耳、山药',emoji:'💧'},
  {name:'秋分',month:9,day:23,advice:'宜养肺润燥，杏仁、蜂蜜、南瓜',emoji:'🍁'},
  {name:'寒露',month:10,day:8,advice:'宜温润养肺，核桃、芝麻、糯米',emoji:'🥶'},
  {name:'霜降',month:10,day:23,advice:'宜温补脾胃，红枣、桂圆、山药',emoji:'❄️'},
  {name:'立冬',month:11,day:7,advice:'宜温补肾阳，羊肉、核桃、韭菜',emoji:'🌨️'},
  {name:'小雪',month:11,day:22,advice:'宜温补御寒，牛肉、生姜、红枣',emoji:'❄️'},
  {name:'大雪',month:12,day:7,advice:'宜大补元气，当归生姜羊肉汤',emoji:'⛄'},
  {name:'冬至',month:12,day:22,advice:'宜温补肾阳，饺子、羊肉、桂圆',emoji:'🧊'},
  {name:'小寒',month:1,day:6,advice:'宜温补驱寒，腊八粥、羊肉汤',emoji:'🥶'},
  {name:'大寒',month:1,day:21,advice:'宜温补收藏，参芪炖鸡、红枣枸杞',emoji:'⛄'}
];

// ═══════════════════════════════════════════
//  SECTION 0A3: Drug-Food Interactions & Medical
// ═══════════════════════════════════════════
const DRUG_FOOD_INTERACTIONS = {
  '华法林':{icon:'💊',riskFoods:{'菠菜':'高维K降低药效','西兰花':'高维K降低药效','羽衣甘蓝':'高维K降低药效','猪肝':'高维K降低药效','绿茶':'含维K影响抗凝'},advice:'服药期间保持每日维生素K摄入量稳定，避免突然大量食用深绿色叶菜。'},
  '他汀类(降脂药)':{icon:'💊',riskFoods:{'西柚':'抑制药物代谢酶，增加副作用风险','柚子':'同西柚，影响药物代谢'},advice:'服药期间避免食用西柚及西柚汁，至少间隔4小时。'},
  'ACEI(普利类降压药)':{icon:'💊',riskFoods:{'香蕉':'高钾可能导致血钾升高','土豆':'高钾可能影响药效','菠菜':'高钾风险'},advice:'监测血钾水平，适量控制高钾食物摄入。'},
  '二甲双胍':{icon:'💊',riskFoods:{'酒精':'增加乳酸性酸中毒风险'},advice:'服药期间严格避免饮酒。'},
  '优甲乐(甲状腺素)':{icon:'💊',riskFoods:{'大豆制品':'影响药物吸收','高纤维食物':'降低吸收率','核桃':'影响吸收'},advice:'空腹服药，与豆制品、高纤维食物间隔至少4小时。'},
  '钙通道阻滞剂(地平类)':{icon:'💊',riskFoods:{'西柚':'增加药物浓度和副作用'},advice:'避免同时食用西柚。'},
  '抗生素(四环素类)':{icon:'💊',riskFoods:{'牛奶':'钙影响药物吸收','酸奶':'钙影响药物吸收','钙片':'影响药物吸收'},advice:'与乳制品间隔至少2小时服用。'}
};

// Surgery nutrition protocols
const SURGERY_PROTOCOLS = {
  preOp:{name:'术前营养',advice:'术前12小时禁食，4小时禁水。术前3天高蛋白、高维生素饮食，增加能量储备。避免高脂、刺激性食物。',foods:['鸡胸肉','鸡蛋','牛奶','香蕉','苹果','米粥','馒头','西兰花']},
  postOp:{name:'术后恢复',advice:'术后遵医嘱逐步恢复饮食：清流质→流质→半流质→软食。优先补充优质蛋白促进伤口愈合。',foods:['鱼汤','鸡汤','蒸蛋羹','藕粉','山药泥','豆腐脑','酸奶','银耳羹']}
};

// ═══════════════════════════════════════════
//  SECTION 0A4: Regional Chinese Recipe Database
// ═══════════════════════════════════════════
const REGIONAL_RECIPES = [
  // ═══ 川菜 (Sichuan) ═══
  {name:'宫保鸡丁',region:'川菜',emoji:'🌶️',cooking:'炒',cal:320,protein:28,fat:18,carbs:12,ingredients:['鸡胸肉300g','花生米50g','干辣椒10g','花椒3g','葱姜蒜','酱油','醋','糖','淀粉','料酒'],steps:'鸡丁上浆滑油→炒香干辣椒花椒→下鸡丁花生→调味汁翻炒',tags:['spicy','protein']},
  {name:'麻婆豆腐',region:'川菜',emoji:'🌶️',cooking:'烧',cal:280,protein:18,fat:16,carbs:14,ingredients:['嫩豆腐400g','牛肉末100g','郫县豆瓣酱30g','花椒粉5g','豆豉','蒜苗','姜蒜','酱油','淀粉'],steps:'豆腐焯水→炒肉末豆瓣酱→加汤烧豆腐→勾芡撒花椒粉',tags:['spicy','plant_protein']},
  {name:'水煮鱼',region:'川菜',emoji:'🌶️',cooking:'煮',cal:380,protein:35,fat:22,carbs:8,ingredients:['草鱼片500g','豆芽200g','干辣椒30g','花椒10g','郫县豆瓣酱','姜蒜','料酒','蛋清','淀粉'],steps:'鱼片上浆→炒香料加汤→烫豆芽垫底→滑鱼片→浇辣椒花椒油',tags:['spicy','seafood']},
  {name:'回锅肉',region:'川菜',emoji:'🥩',cooking:'炒',cal:420,protein:22,fat:35,carbs:10,ingredients:['五花肉300g','蒜苗150g','郫县豆瓣酱20g','甜面酱10g','豆豉','姜片','酱油','糖'],steps:'五花肉煮至断生切片→炒至卷曲吐油→下豆瓣甜面酱→加蒜苗翻炒',tags:['spicy','protein']},
  {name:'鱼香肉丝',region:'川菜',emoji:'🥕',cooking:'炒',cal:300,protein:24,fat:16,carbs:15,ingredients:['猪里脊250g','木耳50g','胡萝卜50g','泡辣椒20g','葱姜蒜','醋','糖','酱油','淀粉'],steps:'肉丝上浆滑油→炒泡椒姜蒜→下木耳胡萝卜→烹鱼香汁翻炒',tags:['spicy','protein']},
  {name:'夫妻肺片',region:'川菜',emoji:'🐂',cooking:'拌',cal:280,protein:30,fat:18,carbs:4,ingredients:['牛腱子200g','牛百叶100g','牛心100g','辣椒油30g','花椒粉','芝麻','花生碎','香菜','蒜泥','酱油','醋'],steps:'牛肉牛杂卤熟切薄片→调红油麻辣汁→浇汁撒花生芝麻',tags:['spicy','cold_dish']},
  {name:'辣子鸡',region:'川菜',emoji:'🍗',cooking:'炒',cal:450,protein:32,fat:28,carbs:18,ingredients:['鸡块500g','干辣椒100g','花椒15g','姜蒜','料酒','酱油','糖','芝麻','葱段'],steps:'鸡块腌制炸至金黄→炒香干辣椒花椒→下鸡块翻炒→调味出锅',tags:['spicy','protein']},
  {name:'担担面',region:'川菜',emoji:'🍜',cooking:'煮',cal:380,protein:16,fat:14,carbs:48,ingredients:['面条200g','猪肉末100g','芽菜30g','芝麻酱','辣椒油','花椒粉','酱油','蒜泥','葱花','花生碎'],steps:'煮面→炒肉臊→调芝麻酱底→拌面浇肉臊撒花生',tags:['spicy','staple']},

  // ═══ 粤菜 (Cantonese) ═══
  {name:'白切鸡',region:'粤菜',emoji:'🐔',cooking:'浸',cal:260,protein:32,fat:14,carbs:2,ingredients:['三黄鸡1500g','姜蓉30g','葱白20g','花生油','盐','沙姜'],steps:'鸡浸熟过冰水→斩件→蘸姜葱油食用',tags:['protein','light']},
  {name:'清蒸鲈鱼',region:'粤菜',emoji:'🐟',cooking:'蒸',cal:220,protein:30,fat:8,carbs:2,ingredients:['鲈鱼500g','葱丝20g','姜丝20g','蒸鱼豉油30ml','花生油','料酒'],steps:'鱼处理干净划刀→铺姜葱蒸8分钟→倒汤汁淋豉油→浇热油',tags:['seafood','light']},
  {name:'煲仔饭',region:'粤菜',emoji:'🍚',cooking:'煲',cal:520,protein:24,fat:18,carbs:65,ingredients:['大米200g','腊肠50g','腊肉50g','油菜心100g','鸡蛋1个','酱油','蚝油','糖','料酒'],steps:'砂锅煮饭→码腊味→焖熟→码焯水油菜→窝蛋→淋酱油汁',tags:['staple','protein']},
  {name:'干炒牛河',region:'粤菜',emoji:'🍜',cooking:'炒',cal:480,protein:22,fat:16,carbs:62,ingredients:['河粉300g','牛肉片150g','豆芽100g','洋葱50g','韭黄','酱油','老抽','糖'],steps:'牛肉滑油→炒河粉至微焦→下豆芽洋葱→加牛肉调味翻炒',tags:['staple','protein']},
  {name:'白灼虾',region:'粤菜',emoji:'🦐',cooking:'灼',cal:180,protein:34,fat:4,carbs:0,ingredients:['基围虾500g','姜片','葱段','料酒','蘸料:生抽蒜蓉辣椒'],steps:'水沸下姜葱酒→虾煮至变红→捞出过冰水→蘸料食用',tags:['seafood','light']},
  {name:'叉烧肉',region:'粤菜',emoji:'🥩',cooking:'烤',cal:340,protein:28,fat:18,carbs:16,ingredients:['梅花肉500g','叉烧酱50g','蜂蜜30g','酱油','老抽','料酒','五香粉','蒜','姜'],steps:'肉腌制4小时→烤制刷蜜汁→切片食用',tags:['protein']},
  {name:'虾饺',region:'粤菜',emoji:'🥟',cooking:'蒸',cal:180,protein:12,fat:6,carbs:20,ingredients:['澄粉100g','虾仁200g','猪肥膘30g','竹笋50g','淀粉','猪油','糖','盐','白胡椒粉'],steps:'澄粉烫面制皮→虾仁调味做馅→包月牙饺→蒸5分钟',tags:['seafood','dimsum']},
  {name:'老火靓汤(排骨莲藕汤)',region:'粤菜',emoji:'🍲',cooking:'煲',cal:250,protein:18,fat:12,carbs:16,ingredients:['排骨300g','莲藕400g','花生50g','红枣8颗','陈皮1片','姜片','盐'],steps:'排骨焯水→所有材料入砂锅→大火煮沸转小火煲2小时→加盐调味',tags:['soup','light']},

  // ═══ 鲁菜 (Shandong) ═══
  {name:'糖醋里脊',region:'鲁菜',emoji:'🍖',cooking:'炸',cal:380,protein:22,fat:18,carbs:35,ingredients:['猪里脊300g','鸡蛋1个','面粉','淀粉','番茄酱','糖','醋','酱油','姜蒜'],steps:'里脊切条上浆→炸至金黄→炒糖醋汁→下肉条裹汁',tags:['protein']},
  {name:'葱烧海参',region:'鲁菜',emoji:'🥒',cooking:'烧',cal:180,protein:16,fat:8,carbs:10,ingredients:['水发海参400g','大葱白200g','酱油','蚝油','糖','料酒','高汤','淀粉'],steps:'海参处理洗净→大葱炸至金黄→加汤烧海参→收汁勾芡',tags:['seafood','light']},
  {name:'九转大肠',region:'鲁菜',emoji:'🥓',cooking:'烧',cal:450,protein:20,fat:35,carbs:12,ingredients:['猪大肠500g','糖色','酱油','醋','料酒','肉桂','砂仁','豆蔻','花椒油','葱姜蒜'],steps:'大肠处理焯水→油炸上色→加料慢烧→收汁淋花椒油',tags:['protein']},
  {name:'油焖大虾',region:'鲁菜',emoji:'🦐',cooking:'焖',cal:280,protein:30,fat:14,carbs:8,ingredients:['大虾500g','葱姜丝','料酒','盐','糖','番茄酱','高汤'],steps:'虾处理开背→煎至变红→加调料焖煮→收汁',tags:['seafood']},

  // ═══ 苏菜 (Jiangsu) ═══
  {name:'红烧肉',region:'苏菜',emoji:'🥩',cooking:'烧',cal:480,protein:18,fat:40,carbs:15,ingredients:['五花肉500g','酱油','老抽','冰糖30g','料酒','八角','桂皮','香叶','葱姜'],steps:'五花肉焯水切块→炒糖色→加料慢炖1.5小时→大火收汁',tags:['protein']},
  {name:'淮扬煮干丝',region:'苏菜',emoji:'🥢',cooking:'煮',cal:200,protein:18,fat:10,carbs:8,ingredients:['豆腐干丝200g','鸡丝50g','火腿丝30g','虾仁50g','高汤','盐'],steps:'干丝焯水→高汤煮开→下干丝配料→小火煨10分钟',tags:['light','soup']},
  {name:'蟹粉狮子头',region:'苏菜',emoji:'🦀',cooking:'炖',cal:400,protein:28,fat:28,carbs:10,ingredients:['猪肉末400g(肥瘦3:7)','蟹粉100g','荸荠50g','鸡蛋','葱姜水','料酒','盐','高汤'],steps:'肉末调味打上劲→团成大丸子→砂锅高汤慢炖2小时',tags:['protein']},

  // ═══ 湘菜 (Hunan) ═══
  {name:'剁椒鱼头',region:'湘菜',emoji:'🐟',cooking:'蒸',cal:280,protein:32,fat:16,carbs:6,ingredients:['胖鱼头1个(约800g)','剁椒100g','野山椒50g','姜蒜末','料酒','蒸鱼豉油','葱花'],steps:'鱼头处理→铺剁椒姜蒜→蒸12分钟→淋豉油→浇热油',tags:['spicy','seafood']},
  {name:'辣椒炒肉',region:'湘菜',emoji:'🌶️',cooking:'炒',cal:350,protein:24,fat:22,carbs:10,ingredients:['五花肉片200g','青椒200g','豆豉','蒜片','酱油','盐','猪油'],steps:'煸五花肉出油→下蒜片豆豉→下青椒爆炒→调味出锅',tags:['spicy','protein']},
  {name:'外婆菜',region:'湘菜',emoji:'🥬',cooking:'炒',cal:220,protein:10,fat:14,carbs:18,ingredients:['梅干菜200g','肉末100g','青红椒50g','蒜','豆豉','酱油','辣椒粉'],steps:'梅干菜泡发切碎→炒肉末→下梅干菜辣椒→调味翻炒',tags:['spicy','vegetable']},

  // ═══ 闽菜 (Fujian) ═══
  {name:'佛跳墙',region:'闽菜',emoji:'🍲',cooking:'炖',cal:380,protein:40,fat:16,carbs:10,ingredients:['鲍鱼','海参','鱼翅','干贝','花胶','猪蹄','鸡','鸭','香菇','冬笋','高汤','绍兴酒'],steps:'各种原料分别处理→逐层码入酒坛→密封炖4小时→开坛食用',tags:['seafood','protein','soup']},
  {name:'荔枝肉',region:'闽菜',emoji:'🍖',cooking:'炸',cal:350,protein:20,fat:18,carbs:28,ingredients:['猪瘦肉300g','荸荠100g','番茄酱','醋','糖','酱油','蒜末','淀粉'],steps:'肉切荔枝花刀上浆→油炸成荔枝状→烹糖醋番茄汁→裹汁出锅',tags:['protein']},

  // ═══ 浙菜 (Zhejiang) ═══
  {name:'西湖醋鱼',region:'浙菜',emoji:'🐟',cooking:'煮',cal:220,protein:32,fat:8,carbs:6,ingredients:['草鱼1条(约750g)','姜末','醋','糖','酱油','料酒','淀粉','姜'],steps:'鱼饿养去土腥→汆烫至熟→炒糖醋姜汁→浇鱼身',tags:['seafood','light']},
  {name:'东坡肉',region:'浙菜',emoji:'🥩',cooking:'炖',cal:520,protein:22,fat:42,carbs:18,ingredients:['五花肉500g','酱油','老抽','冰糖','料酒','葱','姜'],steps:'五花肉焯水→砂锅葱姜垫底→码肉加料→小火炖3小时→扣碗蒸1小时',tags:['protein']},
  {name:'龙井虾仁',region:'浙菜',emoji:'🍵',cooking:'炒',cal:200,protein:28,fat:6,carbs:4,ingredients:['虾仁300g','龙井茶叶5g','蛋清','淀粉','料酒','盐'],steps:'虾仁上浆→龙井泡茶→滑炒虾仁→加茶叶茶汤翻炒',tags:['seafood','light']},

  // ═══ 徽菜 (Anhui) ═══
  {name:'毛豆腐',region:'徽菜',emoji:'🧀',cooking:'煎',cal:250,protein:18,fat:16,carbs:8,ingredients:['毛豆腐400g','辣椒酱','蒜','葱','酱油','菜籽油'],steps:'毛豆腐切块→菜籽油煎至两面金黄→蘸辣酱食用',tags:['plant_protein','light']},
  {name:'臭鳜鱼',region:'徽菜',emoji:'🐟',cooking:'烧',cal:320,protein:34,fat:16,carbs:8,ingredients:['腌制鳜鱼1条(约600g)','五花肉丁50g','笋丁50g','姜蒜','酱油','料酒','糖','辣椒'],steps:'鳜鱼煎至两面金黄→炒五花肉笋丁→加鱼烧制→收汁',tags:['seafood']},

  // ═══ 东北菜 ═══
  {name:'锅包肉',region:'东北菜',emoji:'🍖',cooking:'炸',cal:420,protein:22,fat:22,carbs:36,ingredients:['猪里脊300g','土豆淀粉','胡萝卜丝','葱丝','姜丝','蒜片','白醋','糖','酱油'],steps:'里脊切片挂糊炸两次→烹糖醋汁→下肉片和配菜翻炒',tags:['protein']},
  {name:'地三鲜',region:'东北菜',emoji:'🍆',cooking:'炸',cal:300,protein:6,fat:20,carbs:28,ingredients:['土豆200g','茄子200g','青椒100g','蒜末','酱油','糖','盐','淀粉'],steps:'三种蔬菜分别油炸→炒蒜末→下蔬菜调味→勾芡',tags:['vegetable']},
  {name:'猪肉炖粉条',region:'东北菜',emoji:'🍲',cooking:'炖',cal:450,protein:24,fat:22,carbs:42,ingredients:['五花肉300g','粉条150g','酸菜200g','葱姜','八角','酱油','盐','料酒'],steps:'五花肉煸炒→加酸菜八角→加水炖30分钟→下粉条炖10分钟',tags:['protein','staple']},
  {name:'酱骨架',region:'东北菜',emoji:'🍖',cooking:'卤',cal:380,protein:35,fat:24,carbs:6,ingredients:['猪脊骨1000g','黄豆酱50g','酱油','老抽','八角','桂皮','花椒','姜','葱','料酒','冰糖'],steps:'脊骨焯水→炒酱料→加水卤1.5小时→浸泡入味',tags:['protein']},

  // ═══ 西北菜 ═══
  {name:'兰州牛肉面',region:'西北菜',emoji:'🍜',cooking:'煮',cal:420,protein:22,fat:14,carbs:55,ingredients:['面条200g','牛肉片100g','白萝卜片50g','牛骨汤','辣椒油','蒜苗','香菜','香料包(八角桂皮等)'],steps:'牛骨熬汤→面条拉制煮熟→浇牛肉汤→码牛肉萝卜→加辣椒油',tags:['staple','protein']},
  {name:'大盘鸡',region:'西北菜',emoji:'🍗',cooking:'炖',cal:480,protein:32,fat:22,carbs:42,ingredients:['鸡块500g','土豆300g','青椒100g','皮带面200g','干辣椒','花椒','八角','姜蒜','酱油','豆瓣酱'],steps:'炒鸡块→加料炖煮→下土豆块→加青椒→配皮带面食用',tags:['spicy','protein']},
  {name:'手抓羊肉',region:'西北菜',emoji:'🍖',cooking:'煮',cal:380,protein:36,fat:24,carbs:2,ingredients:['羊肋排1000g','花椒','姜片','盐','孜然粉','辣椒粉','大蒜'],steps:'羊肉冷水下锅撇沫→加姜花椒煮1.5小时→捞出蘸调料食用',tags:['protein']},

  // ═══ 云南/贵州 ═══
  {name:'过桥米线',region:'云南菜',emoji:'🍜',cooking:'烫',cal:420,protein:28,fat:16,carbs:48,ingredients:['米线200g','鸡片50g','鱼片50g','火腿30g','鹌鹑蛋2个','豆芽','韭菜','豆腐皮','鸡汤'],steps:'滚烫鸡汤上桌→依次烫入肉片鱼片蛋→下米线蔬菜→食用',tags:['staple','protein','soup']},
  {name:'酸汤鱼',region:'贵州菜',emoji:'🐟',cooking:'煮',cal:280,protein:30,fat:14,carbs:10,ingredients:['鱼1条(约600g)','酸汤(番茄发酵)','木姜子','辣椒','番茄','豆芽','薄荷','姜蒜'],steps:'酸汤煮开→下鱼煮熟→加木姜子辣椒→配蘸水食用',tags:['seafood','spicy']},

  // ═══ 港式/台式 ═══
  {name:'三杯鸡',region:'台菜',emoji:'🍗',cooking:'烧',cal:380,protein:28,fat:24,carbs:10,ingredients:['鸡块500g','米酒100ml','酱油50ml','麻油50ml','九层塔(罗勒)','姜片','蒜瓣','辣椒','冰糖'],steps:'麻油煸姜蒜→炒鸡块→加米酒酱油糖→收汁→撒九层塔',tags:['protein']},
  {name:'卤肉饭',region:'台菜',emoji:'🍚',cooking:'卤',cal:480,protein:20,fat:24,carbs:52,ingredients:['五花肉丁300g','米饭200g','酱油','老抽','冰糖','八角','桂皮','红葱头','蒜','料酒','鸡蛋'],steps:'炒红葱酥→煸五花肉丁→加料卤1小时→浇在米饭上配卤蛋',tags:['staple','protein']},
  {name:'蚵仔煎',region:'台菜',emoji:'🦪',cooking:'煎',cal:320,protein:16,fat:14,carbs:32,ingredients:['牡蛎200g','地瓜粉100g','鸡蛋2个','青菜','葱花','白胡椒粉','甜辣酱'],steps:'地瓜粉调浆→煎牡蛎→淋蛋液→翻面煎熟→淋甜辣酱',tags:['seafood']}
];

// ═══════════════════════════════════════════
//  SECTION 0A5: Behavioral Psychology - Habit Challenges
// ═══════════════════════════════════════════
const HABIT_CHALLENGES = [
  {id:'water_7d',name:'7天饮水达标',icon:'💧',desc:'连续7天每日饮水达到目标量',target:7,metric:'waterStreak',reward:'🏆 水润达人'},
  {id:'veggie_5d',name:'5天蔬菜挑战',icon:'🥬',desc:'连续5天每餐都有蔬菜',target:5,metric:'veggieStreak',reward:'🌿 膳食纤维之星'},
  {id:'norefine_3d',name:'3天无精制碳水',icon:'🌾',desc:'连续3天用全谷物替代精制碳水',target:3,metric:'wholeGrainStreak',reward:'🌾 全谷物先锋'},
  {id:'log_14d',name:'14天连续记录',icon:'📝',desc:'连续14天记录每日饮食',target:14,metric:'logStreak',reward:'📋 自律大师'},
  {id:'protein_5d',name:'5天足量蛋白',icon:'💪',desc:'连续5天蛋白质摄入达标',target:5,metric:'proteinStreak',reward:'🥩 肌肉守护者'},
  {id:'nofry_7d',name:'7天无油炸',icon:'🚫',desc:'连续7天无油炸食品',target:7,metric:'noFryStreak',reward:'✨ 清爽饮食者'}
];

// Common food name typos and aliases for smart search
const FOOD_ALIASES = {
  'jidan':'鸡蛋','jidang':'鸡蛋','jidan':'鸡蛋','蛋':'煮鸡蛋',
  'mianbao':'面包','mianb':'面包','面包片':'全麦面包',
  'niunai':'牛奶','niun':'牛奶','奶':'牛奶250ml',
  'fan':'米饭','mifan':'米饭','白饭':'米饭150g',
  'zhou':'粥','xifan':'粥','baizhou':'白粥','燕麦':'燕麦粥',
  'jirou':'鸡肉','jixiongrou':'鸡胸肉','jixiong':'鸡胸肉150g',
  'xihongshi':'西红柿','fanqie':'番茄','西红柿':'西红柿炒蛋',
  'tudou':'土豆','tud':'土豆','malingshu':'土豆',
  'doufu':'豆腐','douf':'豆腐','tofu':'豆腐',
  'pingguo':'苹果','pingg':'苹果','apple':'苹果',
  'xiangjiao':'香蕉','xianj':'香蕉','banana':'香蕉',
  'chengzi':'橙子','chengz':'橙子','orange':'橙子',
  'putao':'葡萄','put':'葡萄','grape':'葡萄',
  'xigua':'西瓜','xig':'西瓜','watermelon':'西瓜',
  'caomei':'草莓','caom':'草莓','strawberry':'草莓',
  'mihoutao':'猕猴桃','mihout':'猕猴桃','kiwi':'猕猴桃',
  'niuyouguo':'牛油果','avocado':'牛油果',
  'sanwenyu':'三文鱼','sanwen':'三文鱼100g','salmon':'三文鱼100g',
  'xiaren':'虾仁','xia':'虾仁100g','shrimp':'虾仁100g',
  'doujiang':'豆浆','douj':'豆浆','soymilk':'豆浆',
  'suanai':'酸奶','suannai':'酸奶','suann':'酸奶200ml','yogurt':'酸奶200ml',
  'jianguo':'坚果','jiangu':'坚果30g','nut':'坚果30g',
  'mantou':'馒头','mant':'馒头',
  'jiaozi':'饺子','jiao':'饺子8个','dumpling':'饺子8个',
  'baozi':'包子','bao':'包子2个',
  'hongshao':'红烧肉','hongshaorou':'红烧肉',
  'xilanhua':'西兰花','xilan':'西兰花','broccoli':'西兰花',
  'bocai':'菠菜','boc':'菠菜','spinach':'菠菜',
  'shanyao':'山药','shan':'山药',
  'lajiao':'辣椒','la':'辣椒','chili':'辣椒',
  'suan':'大蒜','suant':'大蒜','garlic':'大蒜',
  'shengjiang':'生姜','shengj':'生姜','jiang':'生姜','ginger':'生姜',
  'lvcha':'绿茶','lv':'绿茶','茶':'绿茶','greentea':'绿茶',
  'kafei':'咖啡','kaf':'咖啡','coffee':'咖啡'
};

// ═══════════════════════════════════════════
//  SECTION 0B: Utilities
// ═══════════════════════════════════════════

// Shortcut for document.getElementById (hot path — called hundreds of times per render)
function $(id){return document.getElementById(id)}

// Escape user-provided strings before rendering as HTML (XSS prevention)
function escapeHtml(str) {
  if (!str) return '';
  const div = document.createElement('div');
  div.textContent = str;
  return div.innerHTML;
}
// Escape for HTML attribute values — additionally escapes " to prevent attribute break-out
function escapeAttr(str) {
  return escapeHtml(str).replace(/"/g,'&quot;');
}

// Undo queue — stores pending deletions for 5-second undo window
let undoQueue = [];
function pushUndo(action, data, label) {
  undoQueue.push({ action, data, label, expires: Date.now() + 5000 });
  showUndoToast(label);
}

function showUndoToast(msg) {
  const c = document.getElementById('toastContainer');
  const t = document.createElement('div');
  t.className = 'toast';
  t.innerHTML = `${escapeHtml(msg)} <button class="toast-undo-btn">撤销</button>`;
  c.appendChild(t);
  requestAnimationFrame(() => { requestAnimationFrame(() => t.classList.add('show')); });
  const undoBtn = t.querySelector('.toast-undo-btn');
  undoBtn.onclick = () => {
    const item = undoQueue.pop();
    if (item) { item.action(); t.remove(); }
  };
  setTimeout(() => {
    t.classList.remove('show');
    setTimeout(() => { t.remove(); undoQueue = undoQueue.filter(u => u.expires > Date.now()); }, 300);
  }, 5000);
}

function spawnEmojiRain() {
  const emojis = ['🎉','✨','🥗','💚','🌟','🍃'];
  for (let i = 0; i < 10; i++) {
    const p = document.createElement('div');
    p.className = 'emoji-particle';
    p.textContent = emojis[Math.floor(Math.random() * emojis.length)];
    const dx = (Math.random() - 0.5) * 160;
    const dy = -(40 + Math.random() * 100);
    const dr = (Math.random() - 0.5) * 60;
    p.style.cssText = `left:${35 + Math.random() * 30}%;top:${30 + Math.random() * 20}%;--dx:${dx}px;--dy:${dy}px;--dr:${dr}deg;animation-delay:${Math.random()*0.3}s`;
    document.body.appendChild(p);
    setTimeout(() => p.remove(), 1500);
  }
}

// ═══════════════════════════════════════════
//  SECTION 1: Food Database
// ═══════════════════════════════════════════
const BUILTIN_FOODS = [
  { name:'煮鸡蛋',cal:70,protein:6,fat:5,carbs:1,fiber:0,tags:[],dietaryTags:['halal'] },
  { name:'全麦面包',cal:80,protein:4,fat:1,carbs:15,fiber:2,tags:['whole_grain'],dietaryTags:['vegan'] },
  { name:'牛奶250ml',cal:150,protein:8,fat:8,carbs:12,fiber:0,tags:['dairy'],dietaryTags:['vegetarian'] },
  { name:'燕麦粥',cal:180,protein:6,fat:3,carbs:30,fiber:4,tags:['whole_grain','soft'],dietaryTags:['vegan'] },
  { name:'鸡胸肉150g',cal:200,protein:40,fat:4,carbs:0,fiber:0,tags:['lean_protein'],dietaryTags:['halal'] },
  { name:'西兰花',cal:50,protein:4,fat:0,carbs:10,fiber:3,tags:['vegetable'],dietaryTags:['vegan'] },
  { name:'米饭150g',cal:200,protein:3,fat:0,carbs:45,fiber:1,tags:['refined_carb'],dietaryTags:['vegan','gluten_free'] },
  { name:'糙米饭150g',cal:180,protein:4,fat:1,carbs:38,fiber:3,tags:['whole_grain'],dietaryTags:['vegan','gluten_free'] },
  { name:'三文鱼100g',cal:180,protein:20,fat:10,carbs:0,fiber:0,tags:['omega3'],dietaryTags:[] },
  { name:'苹果',cal:95,protein:0.5,fat:0,carbs:25,fiber:4,tags:['fruit'],dietaryTags:['vegan'] },
  { name:'红薯',cal:130,protein:2,fat:0,carbs:30,fiber:4,tags:['whole_grain'],dietaryTags:['vegan'] },
  { name:'豆腐',cal:80,protein:8,fat:4,carbs:2,fiber:0,tags:['plant_protein','soft'],dietaryTags:['vegan'] },
  { name:'虾仁100g',cal:90,protein:19,fat:1,carbs:0,fiber:0,tags:['lean_protein','seafood'],dietaryTags:[] },
  { name:'菠菜',cal:35,protein:3,fat:0,carbs:5,fiber:2,tags:['vegetable','soft'],dietaryTags:['vegan'] },
  { name:'山药',cal:65,protein:2,fat:0,carbs:14,fiber:2,tags:['vegetable','soft'],dietaryTags:['vegan'] },
  { name:'小米粥',cal:110,protein:2,fat:1,carbs:24,fiber:1,tags:['soft','whole_grain'],dietaryTags:['vegan'] },
  { name:'清蒸鲈鱼',cal:150,protein:22,fat:5,carbs:2,fiber:0,tags:['lean_protein','seafood','low_sodium'],dietaryTags:[] },
  { name:'紫薯',cal:110,protein:2,fat:0,carbs:25,fiber:3,tags:['whole_grain'],dietaryTags:['vegan'] },
  { name:'坚果30g',cal:180,protein:5,fat:16,carbs:6,fiber:3,tags:['healthy_fat'],dietaryTags:['vegan'] },
  { name:'无糖豆浆',cal:80,protein:8,fat:3,carbs:4,fiber:1,tags:['plant_protein'],dietaryTags:['vegan'] },
  { name:'馒头',cal:180,protein:5,fat:1,carbs:38,fiber:1,tags:['refined_carb'],dietaryTags:['vegan'] },
  { name:'饺子8个',cal:280,protein:14,fat:10,carbs:34,fiber:2,tags:[],dietaryTags:[] },
  { name:'包子2个',cal:300,protein:12,fat:8,carbs:44,fiber:2,tags:['refined_carb'],dietaryTags:[] },
  { name:'油条一根',cal:270,protein:5,fat:15,carbs:28,fiber:0.5,tags:['refined_carb','high_fat'],dietaryTags:['vegan'] },
  { name:'凉皮',cal:280,protein:8,fat:6,carbs:45,fiber:1,tags:['refined_carb'],dietaryTags:['vegan'] },
  { name:'西红柿炒蛋',cal:160,protein:10,fat:8,carbs:10,fiber:2,tags:[],dietaryTags:['vegetarian'] },
  { name:'宫保鸡丁',cal:280,protein:24,fat:16,carbs:10,fiber:1,tags:[],dietaryTags:[] },
  { name:'麻婆豆腐',cal:200,protein:14,fat:12,carbs:8,fiber:1,tags:['plant_protein'],dietaryTags:['vegan'] },
  { name:'红烧肉',cal:350,protein:16,fat:30,carbs:4,fiber:0,tags:['high_fat'],dietaryTags:[] },
  { name:'糖醋里脊',cal:320,protein:18,fat:18,carbs:22,fiber:0,tags:['high_fat','high_sugar'],dietaryTags:[] },
  { name:'炒土豆丝',cal:150,protein:3,fat:6,carbs:22,fiber:2,tags:['vegetable'],dietaryTags:['vegan'] },
  { name:'小笼包4个',cal:250,protein:12,fat:10,carbs:28,fiber:1,tags:['refined_carb'],dietaryTags:[] },
  { name:'皮蛋瘦肉粥',cal:200,protein:10,fat:8,carbs:22,fiber:0.5,tags:['soft'],dietaryTags:[] },
  { name:'牛油果',cal:160,protein:2,fat:15,carbs:9,fiber:7,tags:['healthy_fat','fruit'],dietaryTags:['vegan'] },
  { name:'希腊酸奶',cal:100,protein:10,fat:5,carbs:6,fiber:0,tags:['dairy'],dietaryTags:['vegetarian'] },
  { name:'藜麦饭',cal:170,protein:6,fat:3,carbs:30,fiber:5,tags:['whole_grain'],dietaryTags:['vegan','gluten_free'] },
  { name:'秋葵',cal:45,protein:3,fat:0,carbs:8,fiber:4,tags:['vegetable'],dietaryTags:['vegan'] },
  { name:'银耳羹',cal:60,protein:1,fat:0,carbs:14,fiber:4,tags:['soft'],dietaryTags:['vegan'] },
  { name:'蒸南瓜',cal:40,protein:1,fat:0,carbs:10,fiber:2,tags:['vegetable','soft'],dietaryTags:['vegan'] },
  // ── 主食扩展 ──
  { name:'花卷',cal:180,protein:5,fat:2,carbs:35,fiber:1,tags:['refined_carb'],dietaryTags:['vegan'] },
  { name:'白粥',cal:80,protein:2,fat:0,carbs:18,fiber:0.5,tags:['soft'],dietaryTags:['vegan'] },
  { name:'炒饭',cal:350,protein:10,fat:14,carbs:45,fiber:1,tags:['refined_carb'],dietaryTags:[] },
  { name:'粽子',cal:250,protein:6,fat:8,carbs:38,fiber:1,tags:['refined_carb'],dietaryTags:[] },
  { name:'汤圆5个',cal:280,protein:5,fat:12,carbs:38,fiber:0.5,tags:['refined_carb','soft'],dietaryTags:['vegetarian'] },
  { name:'年糕',cal:220,protein:3,fat:1,carbs:48,fiber:0.5,tags:['refined_carb','soft'],dietaryTags:['vegan'] },
  { name:'烧饼',cal:260,protein:7,fat:10,carbs:35,fiber:2,tags:['refined_carb'],dietaryTags:['vegan'] },
  { name:'煎饼',cal:220,protein:7,fat:6,carbs:35,fiber:2,tags:[],dietaryTags:[] },
  { name:'肉夹馍',cal:350,protein:15,fat:14,carbs:40,fiber:2,tags:[],dietaryTags:[] },
  { name:'热干面',cal:400,protein:12,fat:16,carbs:50,fiber:2,tags:['refined_carb'],dietaryTags:[] },
  { name:'炸酱面',cal:420,protein:14,fat:15,carbs:52,fiber:3,tags:['refined_carb'],dietaryTags:[] },
  { name:'阳春面',cal:300,protein:9,fat:6,carbs:48,fiber:1,tags:['refined_carb'],dietaryTags:[] },
  { name:'河粉',cal:320,protein:6,fat:8,carbs:52,fiber:1,tags:['refined_carb'],dietaryTags:[] },
  { name:'肠粉',cal:180,protein:6,fat:4,carbs:30,fiber:1,tags:['soft'],dietaryTags:[] },
  { name:'米粉',cal:280,protein:4,fat:3,carbs:56,fiber:0.5,tags:['refined_carb'],dietaryTags:['vegan','gluten_free'] },
  { name:'方便面',cal:450,protein:9,fat:20,carbs:56,fiber:1,tags:['refined_carb','high_fat'],dietaryTags:[] },
  { name:'葱油饼',cal:320,protein:7,fat:16,carbs:36,fiber:1,tags:['refined_carb','high_fat'],dietaryTags:['vegan'] },
  { name:'八宝粥',cal:160,protein:4,fat:2,carbs:32,fiber:3,tags:['whole_grain','soft'],dietaryTags:['vegan'] },
  // ── 蛋白扩展 ──
  { name:'红烧牛肉',cal:280,protein:26,fat:16,carbs:8,fiber:1,tags:[],dietaryTags:[] },
  { name:'白切鸡',cal:220,protein:28,fat:10,carbs:2,fiber:0,tags:['lean_protein'],dietaryTags:[] },
  { name:'回锅肉',cal:330,protein:18,fat:25,carbs:6,fiber:0.5,tags:['high_fat'],dietaryTags:[] },
  { name:'鱼香肉丝',cal:260,protein:16,fat:14,carbs:16,fiber:1,tags:[],dietaryTags:[] },
  { name:'蒜蓉大虾',cal:120,protein:22,fat:2,carbs:3,fiber:0,tags:['lean_protein','seafood'],dietaryTags:[] },
  { name:'酸菜鱼',cal:200,protein:22,fat:10,carbs:4,fiber:0.5,tags:['seafood'],dietaryTags:[] },
  { name:'黄焖鸡',cal:280,protein:26,fat:14,carbs:8,fiber:1,tags:[],dietaryTags:[] },
  { name:'辣子鸡',cal:300,protein:24,fat:18,carbs:10,fiber:1,tags:['high_fat'],dietaryTags:[] },
  { name:'红烧排骨',cal:320,protein:20,fat:22,carbs:8,fiber:0,tags:['high_fat'],dietaryTags:[] },
  { name:'糖醋排骨',cal:340,protein:18,fat:20,carbs:22,fiber:0,tags:['high_fat','high_sugar'],dietaryTags:[] },
  { name:'粉蒸肉',cal:350,protein:16,fat:24,carbs:18,fiber:1,tags:['high_fat'],dietaryTags:[] },
  { name:'东坡肉',cal:380,protein:14,fat:32,carbs:6,fiber:0,tags:['high_fat'],dietaryTags:[] },
  { name:'叉烧肉',cal:260,protein:20,fat:12,carbs:16,fiber:0.5,tags:[],dietaryTags:[] },
  { name:'可乐鸡翅',cal:280,protein:18,fat:14,carbs:16,fiber:0,tags:[],dietaryTags:[] },
  { name:'卤鸡腿',cal:240,protein:26,fat:12,carbs:4,fiber:0,tags:['lean_protein'],dietaryTags:[] },
  { name:'剁椒鱼头',cal:180,protein:24,fat:8,carbs:6,fiber:0.5,tags:['seafood','lean_protein'],dietaryTags:[] },
  { name:'水煮鱼',cal:240,protein:24,fat:14,carbs:4,fiber:1,tags:['seafood'],dietaryTags:[] },
  { name:'烤鸭',cal:300,protein:22,fat:20,carbs:4,fiber:0,tags:['high_fat'],dietaryTags:[] },
  { name:'盐焗鸡',cal:240,protein:28,fat:12,carbs:2,fiber:0,tags:['lean_protein'],dietaryTags:[] },
  { name:'酱牛肉',cal:220,protein:30,fat:8,carbs:4,fiber:0,tags:['lean_protein'],dietaryTags:[] },
  { name:'孜然羊肉',cal:280,protein:22,fat:16,carbs:8,fiber:1,tags:[],dietaryTags:['halal'] },
  { name:'京酱肉丝',cal:280,protein:18,fat:14,carbs:16,fiber:1,tags:[],dietaryTags:[] },
  { name:'毛血旺',cal:350,protein:20,fat:24,carbs:10,fiber:2,tags:['high_fat'],dietaryTags:[] },
  { name:'梅菜扣肉',cal:380,protein:14,fat:30,carbs:10,fiber:2,tags:['high_fat'],dietaryTags:[] },
  { name:'清蒸鱼',cal:140,protein:22,fat:4,carbs:2,fiber:0,tags:['lean_protein','seafood','low_sodium'],dietaryTags:[] },
  { name:'烤乳鸽',cal:260,protein:24,fat:14,carbs:4,fiber:0,tags:[],dietaryTags:[] },
  // ── 蔬菜扩展 ──
  { name:'拍黄瓜',cal:30,protein:1,fat:0,carbs:6,fiber:1,tags:['vegetable'],dietaryTags:['vegan'] },
  { name:'蒜蓉空心菜',cal:40,protein:3,fat:0,carbs:6,fiber:2,tags:['vegetable'],dietaryTags:['vegan'] },
  { name:'蚝油生菜',cal:45,protein:2,fat:2,carbs:5,fiber:2,tags:['vegetable'],dietaryTags:['vegetarian'] },
  { name:'干锅花菜',cal:120,protein:5,fat:8,carbs:8,fiber:3,tags:['vegetable'],dietaryTags:['vegan'] },
  { name:'地三鲜',cal:180,protein:4,fat:12,carbs:16,fiber:3,tags:['vegetable'],dietaryTags:['vegan'] },
  { name:'醋溜白菜',cal:60,protein:2,fat:3,carbs:8,fiber:2,tags:['vegetable'],dietaryTags:['vegan'] },
  { name:'香菇油菜',cal:65,protein:4,fat:3,carbs:6,fiber:3,tags:['vegetable'],dietaryTags:['vegan'] },
  { name:'白灼菜心',cal:35,protein:2,fat:0,carbs:5,fiber:2,tags:['vegetable','low_sodium'],dietaryTags:['vegan'] },
  { name:'凉拌木耳',cal:50,protein:2,fat:2,carbs:6,fiber:4,tags:['vegetable'],dietaryTags:['vegan'] },
  { name:'凉拌海带丝',cal:30,protein:1,fat:0,carbs:5,fiber:3,tags:['vegetable'],dietaryTags:['vegan'] },
  { name:'清炒豆芽',cal:45,protein:3,fat:2,carbs:5,fiber:2,tags:['vegetable'],dietaryTags:['vegan'] },
  { name:'虎皮青椒',cal:80,protein:2,fat:6,carbs:6,fiber:2,tags:['vegetable'],dietaryTags:['vegan'] },
  { name:'松仁玉米',cal:160,protein:5,fat:8,carbs:18,fiber:3,tags:['vegetable'],dietaryTags:['vegetarian'] },
  { name:'蒜蓉茄子',cal:80,protein:2,fat:5,carbs:8,fiber:3,tags:['vegetable','soft'],dietaryTags:['vegan'] },
  { name:'酸辣土豆丝',cal:120,protein:2,fat:6,carbs:16,fiber:2,tags:['vegetable'],dietaryTags:['vegan'] },
  { name:'上汤娃娃菜',cal:70,protein:4,fat:3,carbs:6,fiber:2,tags:['vegetable','soft'],dietaryTags:[] },
  { name:'干煸四季豆',cal:140,protein:5,fat:8,carbs:14,fiber:3,tags:['vegetable'],dietaryTags:['vegan'] },
  // ── 水果扩展 ──
  { name:'香蕉',cal:105,protein:1,fat:0,carbs:27,fiber:3,tags:['fruit'],dietaryTags:['vegan'] },
  { name:'橙子',cal:62,protein:1,fat:0,carbs:15,fiber:2,tags:['fruit'],dietaryTags:['vegan'] },
  { name:'葡萄200g',cal:140,protein:1,fat:0,carbs:36,fiber:2,tags:['fruit'],dietaryTags:['vegan'] },
  { name:'西瓜300g',cal:90,protein:2,fat:0,carbs:22,fiber:1,tags:['fruit'],dietaryTags:['vegan'] },
  { name:'草莓150g',cal:50,protein:1,fat:0,carbs:12,fiber:3,tags:['fruit'],dietaryTags:['vegan'] },
  { name:'猕猴桃',cal:56,protein:1,fat:0,carbs:13,fiber:3,tags:['fruit'],dietaryTags:['vegan'] },
  { name:'梨',cal:80,protein:0.5,fat:0,carbs:20,fiber:3,tags:['fruit'],dietaryTags:['vegan'] },
  { name:'桃子',cal:68,protein:1,fat:0,carbs:17,fiber:2,tags:['fruit'],dietaryTags:['vegan'] },
  { name:'芒果',cal:90,protein:1,fat:0,carbs:23,fiber:2,tags:['fruit'],dietaryTags:['vegan'] },
  { name:'柚子',cal:42,protein:1,fat:0,carbs:10,fiber:1,tags:['fruit'],dietaryTags:['vegan'] },
  { name:'樱桃100g',cal:65,protein:1,fat:0,carbs:16,fiber:2,tags:['fruit'],dietaryTags:['vegan'] },
  { name:'火龙果',cal:55,protein:1,fat:0,carbs:13,fiber:2,tags:['fruit'],dietaryTags:['vegan'] },
  { name:'蓝莓100g',cal:57,protein:0.7,fat:0.3,carbs:14,fiber:2.4,tags:['fruit'],dietaryTags:['vegan'] },
  { name:'菠萝',cal:50,protein:0.5,fat:0,carbs:13,fiber:1,tags:['fruit'],dietaryTags:['vegan'] },
  { name:'木瓜',cal:43,protein:0.5,fat:0,carbs:11,fiber:2,tags:['fruit'],dietaryTags:['vegan'] },
  { name:'哈密瓜',cal:40,protein:0.5,fat:0,carbs:10,fiber:1,tags:['fruit'],dietaryTags:['vegan'] },
  { name:'石榴',cal:72,protein:1.5,fat:0.5,carbs:17,fiber:4,tags:['fruit'],dietaryTags:['vegan'] },
  // ── 饮品扩展 ──
  { name:'豆浆',cal:80,protein:7,fat:2,carbs:6,fiber:1,tags:['plant_protein'],dietaryTags:['vegan'] },
  { name:'酸奶200ml',cal:120,protein:6,fat:4,carbs:16,fiber:0,tags:['dairy'],dietaryTags:['vegetarian'] },
  { name:'绿豆汤',cal:100,protein:3,fat:0,carbs:22,fiber:2,tags:[],dietaryTags:['vegan'] },
  { name:'酸梅汤',cal:80,protein:0,fat:0,carbs:20,fiber:0,tags:[],dietaryTags:['vegan'] },
  { name:'柠檬水',cal:20,protein:0,fat:0,carbs:5,fiber:0,tags:[],dietaryTags:['vegan'] },
  { name:'椰汁',cal:90,protein:1,fat:2,carbs:18,fiber:0,tags:[],dietaryTags:['vegan'] },
  { name:'菊花茶',cal:5,protein:0,fat:0,carbs:1,fiber:0,tags:[],dietaryTags:['vegan'] },
  { name:'杏仁露',cal:130,protein:2,fat:5,carbs:20,fiber:1,tags:[],dietaryTags:['vegan'] },
  // ── 零食扩展 ──
  { name:'核桃30g',cal:195,protein:4,fat:19,carbs:4,fiber:2,tags:['healthy_fat'],dietaryTags:['vegan'] },
  { name:'花生30g',cal:170,protein:8,fat:14,carbs:6,fiber:2,tags:['healthy_fat'],dietaryTags:['vegan'] },
  { name:'红枣5颗',cal:80,protein:1,fat:0,carbs:18,fiber:3,tags:['fruit'],dietaryTags:['vegan'] },
  { name:'蛋挞',cal:250,protein:5,fat:15,carbs:24,fiber:0.5,tags:['high_fat'],dietaryTags:['vegetarian'] },
  { name:'月饼',cal:350,protein:6,fat:18,carbs:42,fiber:2,tags:['high_fat','high_sugar'],dietaryTags:[] },
  { name:'绿豆糕',cal:150,protein:3,fat:6,carbs:22,fiber:1,tags:[],dietaryTags:['vegetarian'] },
  { name:'黑芝麻糊',cal:180,protein:5,fat:8,carbs:24,fiber:3,tags:['soft'],dietaryTags:['vegan'] },
  { name:'藕粉',cal:120,protein:1,fat:0,carbs:28,fiber:1,tags:['soft'],dietaryTags:['vegan'] },
  { name:'双皮奶',cal:160,protein:6,fat:8,carbs:18,fiber:0,tags:['dairy','soft'],dietaryTags:['vegetarian'] },
  { name:'龟苓膏',cal:45,protein:0,fat:0,carbs:10,fiber:1,tags:[],dietaryTags:['vegan'] }
];

let customFoods = [];
function loadCustomFoods() {
  try{const s=localStorage.getItem(CUSTOM_FOODS_KEY);if(s)customFoods=JSON.parse(s)}catch(e){}
  if(!Array.isArray(customFoods))customFoods=[];
}
function saveCustomFoods(){localStorage.setItem(CUSTOM_FOODS_KEY,JSON.stringify(customFoods))}
function getAllFoods(){return[...BUILTIN_FOODS,...customFoods]}

// ═══════════════════════════════════════════
//  SECTION 2: Settings / Theme Manager
// ═══════════════════════════════════════════
let appSettings = { theme:'auto',a11y:'standard',reminders:{meals:false,water:false},version:3,aiMode:false,aiFeatures:{autoAnalyze:true,smartSwap:true,mealPlan:false,photoAuto:false} };
function loadSettings(){
  try{const s=localStorage.getItem(SETTINGS_KEY);if(s){appSettings={...appSettings,...JSON.parse(s)};if(typeof appSettings.aiMode==='undefined')appSettings.aiMode=false;if(!appSettings.aiFeatures)appSettings.aiFeatures={autoAnalyze:true,smartSwap:true,mealPlan:false,photoAuto:false}}}catch(e){}
}
function saveSettings(){localStorage.setItem(SETTINGS_KEY,JSON.stringify(appSettings))}
function detectDeviceTier(){
  if(appSettings.deviceTier&&appSettings.deviceTier!=='auto')return appSettings.deviceTier;
  var low=0;if(navigator.hardwareConcurrency&&navigator.hardwareConcurrency<4)low++;if(navigator.deviceMemory&&navigator.deviceMemory<4)low++;if(window.screen.width<360)low++;
  return low>=2?'low':(navigator.hardwareConcurrency<8||navigator.deviceMemory<8?'mid':'high');
}
function applyTheme(){
  const root=document.documentElement;
  let theme=appSettings.theme;
  if(theme==='auto')theme=window.matchMedia('(prefers-color-scheme:dark)').matches?'dark':'light';
  root.setAttribute('data-theme',theme);
  root.setAttribute('data-a11y',appSettings.a11y==='standard'?'':appSettings.a11y);
  if(!root.getAttribute('data-device-tier')||appSettings.deviceTier==='auto'){var tier=detectDeviceTier();root.setAttribute('data-device-tier',tier)}
}
function toggleTheme(){
  const cycle=['light','dark','auto'];const idx=cycle.indexOf(appSettings.theme);
  appSettings.theme=cycle[(idx+1)%3];saveSettings();applyTheme();return appSettings.theme;
}
function cycleA11y(){
  const cycle=['standard','large','elderly'];const idx=cycle.indexOf(appSettings.a11y);
  appSettings.a11y=cycle[(idx+1)%3];saveSettings();applyTheme();renderAll();return appSettings.a11y;
}
window.matchMedia('(prefers-color-scheme:dark)').addEventListener('change',()=>{if(appSettings.theme==='auto')applyTheme()});

// ═══════════════════════════════════════════
//  SECTION 3: AI Configuration
// ═══════════════════════════════════════════
let aiConfig = { enabled:false,endpoint:'https://api.openai.com/v1/chat/completions',apiKey:'',model:'gpt-4o-mini',personality:{name:'小智',avatar:'🤖',greetingStyle:'warm'},memory:{summary:'',preferences:{likes:[],dislikes:[],allergies:[]},feedbackLog:[],insights:[],lastInteraction:null} };
function loadAiConfig(){
  try{var s=localStorage.getItem(AI_CONFIG_KEY);if(s){var parsed=JSON.parse(s);aiConfig={...aiConfig,...parsed};if(parsed.apiKey&&parsed.apiKey.length>20){aiConfig.apiKey=deobfuscateKey(parsed.apiKey)||parsed.apiKey}if(!aiConfig.personality)aiConfig.personality={name:'小智',avatar:'🤖',greetingStyle:'warm'};if(!aiConfig.memory)aiConfig.memory={summary:'',preferences:{likes:[],dislikes:[],allergies:[]},feedbackLog:[],insights:[],lastInteraction:null}}}catch(e){}
}
function saveAiConfig(){var save={enabled:aiConfig.enabled,endpoint:aiConfig.endpoint,apiKey:obfuscateKey(aiConfig.apiKey),model:aiConfig.model,personality:aiConfig.personality,memory:aiConfig.memory};localStorage.setItem(AI_CONFIG_KEY,JSON.stringify(save))}
async function callAI(messages,temperature=0.7){
  if(!aiConfig.enabled||!aiConfig.apiKey)throw new Error('AI未配置');
  // Normalize endpoint — trim trailing path segments if needed
  var endpoint=aiConfig.endpoint.trim().replace(/\/+$/,'');
  var model=aiConfig.model.trim();
  // Prepend persona system message
  var fullMessages=[{role:'system',content:getPersonaPrefix()}];
  // Append memory context if available
  var memCtx=buildMemoryContext();
  if(memCtx){fullMessages.push({role:'system',content:'用户饮食记忆：'+memCtx})}
  fullMessages=fullMessages.concat(messages);
  var headers={'Content-Type':'application/json','Authorization':`Bearer ${aiConfig.apiKey}`};
  var body={model:model,messages:fullMessages,temperature:temperature,max_tokens:2048};
  var ctrl=new AbortController();var timer=setTimeout(function(){ctrl.abort()},30000);
  var resp;try{resp=await fetch(endpoint,{method:'POST',headers:headers,body:JSON.stringify(body),signal:ctrl.signal})}finally{clearTimeout(timer)}
  if(!resp.ok){
    var errText='';try{var err=await resp.json();errText=err.error?.message||err.message||JSON.stringify(err)}catch(e){errText=await resp.text().catch(function(){return''})}
    throw new Error(errText||('API错误 '+resp.status));
  }
  var data=await resp.json();
  var content=data.choices[0].message.content;
  if(!content)throw new Error('AI返回为空');
  // Record interaction in memory
  updateMemory({type:'chat',summary:content.slice(0,200)});
  return content;
}

// ═══════════════════════════════════════════
//  SECTION 4: Core Data Layer
// ═══════════════════════════════════════════
let appData = { family:{members:[],currentMemberId:null},mealsByMember:{},historyByMember:{},weightLogs:{},mealPlans:{}};
let chartInstance=null,weightChartInstance=null,miniChartInstance=null;
let chartTimers=[]; // track setTimeout IDs so we can cancel pending chart draws on view switch
function todayStr(){return new Date().toISOString().slice(0,10)}
function saveData(){try{localStorage.setItem(STORAGE_KEY,JSON.stringify(appData))}catch(e){showToast('⚠️ 存储空间不足，数据未保存')}}
function loadData(){
  try{
    const saved=localStorage.getItem(STORAGE_KEY);
    if(saved){appData=JSON.parse(saved);if(!appData.weightLogs)appData.weightLogs={};if(!appData.mealPlans)appData.mealPlans={}}
  }catch(e){}
  if(!appData.family?.members)appData.family={members:[],currentMemberId:null};
  if(!appData.mealsByMember)appData.mealsByMember={};
  if(!appData.historyByMember)appData.historyByMember={};
  if(!appData.weightLogs)appData.weightLogs={};
  if(!appData.mealPlans)appData.mealPlans={};
  if(appData.family.members.length===0){
    appData.family.members=[
      {id:'m0',name:'我',age:30,gender:'male',weight:70,height:175,healthGoal:'保持健康',healthTags:[],chronicConditions:['无'],waterTarget:2000,avatar:'👤',targetWeight:70,dietaryRestrictions:[]}
    ];
    appData.family.currentMemberId='family';
  }
  if(!appData.family.currentMemberId)appData.family.currentMemberId='family';
  appData.family.members.forEach(m=>{
    if(!m.targetWeight)m.targetWeight=m.weight;
    if(!m.waterTarget)m.waterTarget=Math.round(m.weight*30);
    if(!m.dietaryRestrictions)m.dietaryRestrictions=[];
    if(!m.healthTags)m.healthTags=[];
    if(!m.chronicConditions)m.chronicConditions=['无'];
    if(!m.healthGoal)m.healthGoal='保持健康';
    if(!m.avatar)m.avatar='👤';
    if(!m.medications)m.medications=[];
    if(!m.tcmConstitution)m.tcmConstitution='';
    if(!m.gender)m.gender='male';
    if(!m.weight||m.weight<20)m.weight=70;
    if(!m.height||m.height<80)m.height=175;
    if(!m.age||m.age<1)m.age=30;
  });
}
function isFamilyMode(){return appData.family.currentMemberId==='family'}
function getCurrentMember(){return appData.family.members.find(m=>m.id===appData.family.currentMemberId)}
function getTodayData(mid){
  if(!appData.mealsByMember[mid])appData.mealsByMember[mid]={};
  const day=todayStr();
  if(!appData.mealsByMember[mid][day])appData.mealsByMember[mid][day]={meals:[],water:0};
  return appData.mealsByMember[mid][day];
}

// ═══════════════════════════════════════════
//  SECTION 5: Nutrition Engine
// ═══════════════════════════════════════════
function calcBMI(m){return(m.weight/((m.height/100)**2)).toFixed(1)}
function calcTDEE(m){
  const bmr=m.gender==='male'?10*m.weight+6.25*m.height-5*m.age+5:10*m.weight+6.25*m.height-5*m.age-161;
  return Math.round(bmr*1.55);
}
function calcMacros(m){
  var ht=m.healthTags||[];var cc=m.chronicConditions||[];
  const tdee=calcTDEE(m);let protein=Math.round(m.weight*1.2);let fat=Math.round(tdee*0.25/9);let carbs=Math.round(tdee*0.55/4);let fiber=25;
  if(ht.includes('hypertension'))fat=Math.round(tdee*0.2/9);
  if(ht.includes('high_sugar_risk')||cc.includes('糖尿病')){carbs=Math.round(tdee*0.4/4);protein=Math.round(m.weight*1.5);fat=Math.round(tdee*0.35/9);fiber=30}
  if(ht.includes('high_lipid')||cc.includes('高血脂'))fat=Math.round(tdee*0.18/9);
  if(m.age>=60){carbs=Math.round(tdee*0.5/4);protein=Math.round(m.weight*1.1);fat=Math.round(tdee*0.22/9);fiber=28}
  return{cal:tdee,protein,fat,carbs,fiber};
}
function getCurrentNutrients(){
  const td=getTodayData(appData.family.currentMemberId);
  const n={cal:0,protein:0,fat:0,carbs:0,fiber:0};
  td.meals.forEach(ml=>ml.foods.forEach(f=>{const p=f.portion||1;n.cal+=f.cal*p;n.protein+=f.protein*p;n.fat+=f.fat*p;n.carbs+=f.carbs*p;n.fiber+=f.fiber*p}));
  return n;
}
function getNutrientsForMember(mid){
  const td=getTodayData(mid);
  const n={cal:0,protein:0,fat:0,carbs:0,fiber:0};
  td.meals.forEach(ml=>ml.foods.forEach(f=>{const p=f.portion||1;n.cal+=f.cal*p;n.protein+=f.protein*p;n.fat+=f.fat*p;n.carbs+=f.carbs*p;n.fiber+=f.fiber*p}));
  return n;
}

// ═══════════════════════════════════════════
//  SECTION 6: Three-Color Scoring + Age-Based
// ═══════════════════════════════════════════
function getAgeGroup(m){
  if(m.age<40)return'young';if(m.age<60)return'middle';return'senior';
}
function computeScore(m){
  const macros=calcMacros(m);const n=getNutrientsForMember(m.id);
  return calcScoreFromNutrients(n,macros,m);
}
function computeScoreForMember(m,n){return calcScoreFromNutrients(n,calcMacros(m),m)}
function calcScoreFromNutrients(n,macros,m,waterOverride){
  if(n.cal===0)return -1; // No meals logged today
  let score=60;const waterVal=waterOverride!==undefined?waterOverride:(getTodayData(m.id).water||0);
  const waterOk=waterVal>=(m.waterTarget||2000)*0.7;
  const ageGroup=getAgeGroup(m);
  // Base bonuses
  if(n.cal>0&&n.cal<=macros.cal*1.1&&n.cal>=macros.cal*0.6)score+=15;
  else if(n.cal>0&&n.cal<=macros.cal*1.2&&n.cal>=macros.cal*0.4)score+=8;
  if(n.protein>=macros.protein*0.7)score+=5;
  if(n.fiber>=20)score+=5;
  if(waterOk)score+=5;
  // Age-specific bonuses
  if(ageGroup==='senior'&&n.fiber>=25)score+=3;
  if(ageGroup==='young'&&n.protein>=macros.protein*0.9)score+=3;
  if(ageGroup==='middle'&&n.fat<=macros.fat)score+=3;
  // Penalties
  if(n.cal>macros.cal*1.3)score-=15;else if(n.cal>macros.cal*1.1)score-=5;
  if(n.cal>0&&n.cal<macros.cal*0.3)score-=10;
  if(n.protein<macros.protein*0.4&&n.cal>0)score-=10;
  if(n.fat>macros.fat*1.5)score-=10;
  if(n.fiber<15&&n.cal>0)score-=5;
  // Chronic disease scoring adjustments
  var conds=m.chronicConditions||[],td=getTodayData(m.id);
  if(conds.includes('diabetes')||(m.healthTags||[]).includes('high_sugar_risk')){if(n.fiber>=30)score+=5;if(n.carbs>macros.carbs*1.3)score-=8}
  if(conds.includes('hypertension')||(m.healthTags||[]).includes('hypertension')){var na=getSodiumEstimate(td.meals);if(na>2000)score-=10;else if(na>1500)score-=5}
  if(conds.includes('hyperlipidemia')||(m.healthTags||[]).includes('high_lipid')){var sf=getSaturatedFatEstimate(td.meals);if(sf>20)score-=10;else if(sf>15)score-=5}
  if(conds.includes('gout')){var pw=getPurineWarnings(td.meals?td.meals.reduce(function(a,ml){return a.concat(ml.foods)},[]):[]);if(pw.high.length>0)score-=15;else if(pw.medium.length>2)score-=5;if(td.water>=(m.waterTarget||2000))score+=4}
  if(conds.includes('fattyLiver')){var fe=getFructoseEstimate(td.meals);if(fe>30)score-=10;if(n.carbs>macros.carbs*1.2)score-=6}
  return Math.min(100,Math.max(0,score));
}
function animateCountUp(el,target,duration){
  duration=duration||800;if(!el||typeof target!=='number'){if(el)el.textContent=target;return}
  var rootStyle=getComputedStyle(document.documentElement);
  if(rootStyle.getPropertyValue('--motion-enabled').trim()==='0'){el.textContent=target;return}
  var startTime=null,startVal=0;
  function tick(ts){
    if(!startTime)startTime=ts;
    var elapsed=ts-startTime,progress=Math.min(1,elapsed/duration);
    var eased=1-Math.pow(1-progress,3);
    var current=Math.round(startVal+(target-startVal)*eased);
    el.textContent=current;
    if(progress<1){requestAnimationFrame(tick)}
    else{el.textContent=target;el.classList.add('count-up')}
  }
  requestAnimationFrame(tick);
}

function getRatingInfo(score){
  if(score<0)return{grade:'neutral',label:'暂无数据',emoji:'📊',color:'var(--text-muted)',bg:'var(--bg-card-alt)'};
  if(score>=80)return{grade:'green',label:'达标',emoji:'🟢',color:'var(--rating-green)',bg:'var(--rating-green-bg)'};
  if(score>=50)return{grade:'yellow',label:'警示',emoji:'🟡',color:'var(--rating-yellow)',bg:'var(--rating-yellow-bg)'};
  return{grade:'red',label:'注意',emoji:'🔴',color:'var(--rating-red)',bg:'var(--rating-red-bg)'};
}
function getAgeGroupAdvice(m){
  const g=getAgeGroup(m);
  if(g==='young')return'青年阶段需充足能量与优质蛋白，维持肌肉量与代谢活力。';
  if(g==='middle')return'中年阶段关注膳食纤维与抗氧化，控制钠摄入，预防慢性病。';
  return'银龄阶段需钙、VD、B12补充，选择软烂易消化食材，维持骨骼健康。';
}
function getScoreFeedback(score,n,macros){
  const items=[];
  if(n.cal===0)items.push('今日尚未记录饮食，开始记录以获取评分');
  if(n.cal>macros.cal*1.3)items.push('热量摄入偏高，建议减少主食或油脂');
  if(n.cal>0&&n.cal<macros.cal*0.3)items.push('热量摄入不足，请保证三餐规律');
  if(n.protein<macros.protein*0.4)items.push('蛋白质不足，建议增加鱼/肉/蛋/豆制品');
  if(n.fiber<15)items.push('膳食纤维不足，多吃蔬菜和全谷物');
  if(n.fat>macros.fat*1.5)items.push('脂肪摄入偏高，减少油炸和高脂食物');
  return items;
}

function getSodiumEstimate(meals){
  var total=0;
  if(!meals)return 0;
  meals.forEach(function(ml){ml.foods.forEach(function(f){var ext=FOOD_EXTENDED[f.name];if(ext&&ext.sodium)total+=ext.sodium*(f.portion||1)})});
  return Math.round(total);
}
function getPurineWarnings(foods){
  var high=[],medium=[];
  if(!foods)return{high:[],medium:[]};
  foods.forEach(function(f){var ext=FOOD_EXTENDED[f.name];if(ext&&ext.purineLevel==='high')high.push(f.name);else if(ext&&ext.purineLevel==='medium')medium.push(f.name)});
  return{high:high,medium:medium};
}
function getFructoseEstimate(meals){
  var total=0;
  if(!meals)return 0;
  meals.forEach(function(ml){ml.foods.forEach(function(f){var name=f.name;DISEASE_CONFIG.fattyLiver.fructoseFoods.forEach(function(ff){if(name.includes(ff)||ff.includes(name))total+=15*(f.portion||1)})})});
  return Math.round(total);
}
function getSaturatedFatEstimate(meals){
  var total=0;
  if(!meals)return 0;
  meals.forEach(function(ml){ml.foods.forEach(function(f){if(f.tags&&f.tags.includes('high_fat'))total+=f.fat*0.4*(f.portion||1);total+=f.fat*0.15*(f.portion||1)})});
  return Math.round(total);
}
function getDiseaseLimits(member){
  var limits={sodium:5000,saturatedFat:30,addedSugar:50,purine:'none'};
  var conds=member.chronicConditions||[];
  conds.forEach(function(c){var cfg=DISEASE_CONFIG[c];if(!cfg)return;
    if(cfg.maxSodium)limits.sodium=Math.min(limits.sodium,cfg.maxSodium);
    if(cfg.maxSaturatedFat)limits.saturatedFat=Math.min(limits.saturatedFat,cfg.maxSaturatedFat);
    if(cfg.maxAddedSugar)limits.addedSugar=Math.min(limits.addedSugar,cfg.maxAddedSugar);
  });
  return limits;
}
function getConditionAdvice(member){
  var advices=[];
  var conds=member.chronicConditions||[];
  conds.forEach(function(c){var cfg=DISEASE_CONFIG[c];if(cfg)advices.push(cfg.icon+' '+cfg.name+': '+cfg.aiContext)});
  return advices;
}

// ═══════════════════════════════════════════
//  SECTION 7: Food Filtering (dietary)
// ═══════════════════════════════════════════
function filterFoodsByDiet(foods,member){
  if(!member||!member.dietaryRestrictions||member.dietaryRestrictions.length===0)return foods;
  return foods.filter(f=>{
    const dt=f.dietaryTags||[];
    for(const r of member.dietaryRestrictions){
      if(r==='vegan'&&!dt.includes('vegan'))return false;
      if(r==='vegetarian'&&!dt.includes('vegetarian')&&!dt.includes('vegan'))return false;
      // Halal: animal proteins must be halal-tagged; vegan/vegetarian foods are inherently compatible
      if(r==='halal'&&!dt.includes('halal')&&!dt.includes('vegan')&&!dt.includes('vegetarian')){
        const tags=f.tags||[];
        if(tags.includes('lean_protein')||tags.includes('high_fat')||tags.includes('seafood'))return false;
      }
      if(r==='lactose'&&(f.tags||[]).includes('dairy'))return false;
      if(r==='gluten'&&!(dt.includes('gluten_free')))return false;
      if(r==='nut_allergy'&&f.name.includes('坚果'))return false;
    }
    return true;
  });
}

// ═══════════════════════════════════════════
//  SECTION 8: Smart Recommendations
// ═══════════════════════════════════════════
function smartMeal(type,member=null){
  const m=member||getCurrentMember();if(!m)return{foods:[],total:{cal:0,protein:0,fat:0,carbs:0,fiber:0}};
  const macros=calcMacros(m),ht=m.healthTags||[],cc=m.chronicConditions||[],isSugar=ht.includes('high_sugar_risk')||cc.includes('糖尿病');
  const isHtn=ht.includes('hypertension'),isLipid=ht.includes('high_lipid')||cc.includes('高血脂'),isElder=m.age>=60;
  let allFoods=filterFoodsByDiet(getAllFoods(),m);
  let carbPool=allFoods.filter(f=>f.tags.includes('whole_grain')&&f.carbs>10);
  if(isSugar)carbPool=carbPool.filter(f=>f.fiber>=3);
  if(type==='晚餐')carbPool=carbPool.filter(f=>f.carbs<30);
  let proteinPool=allFoods.filter(f=>f.protein>=10&&f.fat<15);
  if(isHtn||isLipid)proteinPool=proteinPool.filter(f=>f.fat<8);
  if(isElder)proteinPool=proteinPool.filter(f=>f.tags.includes('soft')||f.name.includes('鱼')||f.name.includes('虾')||f.tags.includes('plant_protein'));
  let vegPool=allFoods.filter(f=>f.tags.includes('vegetable')&&f.fiber>=2);
  const carb=carbPool[Math.floor(Math.random()*carbPool.length)]||allFoods.find(f=>f.name==='糙米饭150g');
  const protein=proteinPool[Math.floor(Math.random()*proteinPool.length)]||allFoods.find(f=>f.name==='鸡胸肉150g');
  const veg=vegPool[Math.floor(Math.random()*vegPool.length)]||allFoods.find(f=>f.name==='西兰花');
  const foods=[carb,protein,veg].filter(Boolean);
  const total=foods.reduce((a,b)=>({cal:a.cal+b.cal,protein:a.protein+b.protein,fat:a.fat+b.fat,carbs:a.carbs+b.carbs,fiber:a.fiber+b.fiber}),{cal:0,protein:0,fat:0,carbs:0,fiber:0});
  return{foods,total};
}
function generateBreakfast(member=null){
  const m=member||getCurrentMember();if(!m)return[];
  const isSugar=(m.healthTags||[]).includes('high_sugar_risk');
  let allFoods=filterFoodsByDiet(getAllFoods(),m);
  const pool=[allFoods.find(f=>f.name==='燕麦粥'),allFoods.find(f=>f.name==='煮鸡蛋'),isSugar?allFoods.find(f=>f.name==='无糖豆浆'):allFoods.find(f=>f.name==='苹果')].filter(Boolean);
  if(pool.length<2)return[allFoods.find(f=>f.name==='煮鸡蛋'),allFoods.find(f=>f.name==='全麦面包')].filter(Boolean);
  return pool.map(f=>({...f}));
}
function getSeasonalBoost(){
  const m=new Date().getMonth()+1;
  if(m>=3&&m<=5)return{emoji:'🌸',label:'春季养肝',tip:'宜食绿色蔬菜、芽菜、枸杞'};
  if(m>=6&&m<=8)return{emoji:'☀️',label:'夏季清热',tip:'宜食瓜类、绿豆、苦瓜、冬瓜'};
  if(m>=9&&m<=11)return{emoji:'🍂',label:'秋季润燥',tip:'宜食梨、银耳、百合、山药'};
  return{emoji:'❄️',label:'冬季温补',tip:'宜食羊肉、萝卜、红枣、姜'};
}

// TCM Utility Functions
function getCurrentSolarTerm(){
  var now=new Date();var m=now.getMonth()+1;var d=now.getDate();
  // Find the most recent solar term
  var terms=SOLAR_TERMS.slice();
  var current=null;
  for(var i=0;i<terms.length;i++){
    if(terms[i].month<m||(terms[i].month===m&&terms[i].day<=d)){current=terms[i]}
  }
  if(!current)current=SOLAR_TERMS[SOLAR_TERMS.length-1]; // use last term for early January
  return current;
}

function getFoodNatureTag(foodName){
  var nature=FOOD_NATURE[foodName];if(!nature)return null;
  var labels={寒:'寒',凉:'凉',平:'平',温:'温',热:'热'};
  var classes={寒:'nature-cold',凉:'nature-cool',平:'nature-neutral',温:'nature-warm',热:'nature-hot'};
  return{label:labels[nature]||nature,cls:classes[nature]||'',nature:nature};
}

function getTCMCompatibleFoods(foods,member){
  if(!member||!member.tcmConstitution)return foods;
  var tc=TCM_CONSTITUTIONS[member.tcmConstitution];if(!tc)return foods;
  if(tc.avoid.length===0)return foods;
  return foods.filter(function(f){
    var natureInfo=getFoodNatureTag(f.name);
    if(!natureInfo)return true;
    return tc.avoid.indexOf(natureInfo.nature)<0;
  });
}

function getShanghuoScore(meals,days){
  if(!meals||meals.length===0)return 0;
  var hotCount=0;var allFoods=[];
  meals.forEach(function(ml){ml.foods.forEach(function(f){allFoods.push(f.name)})});
  allFoods.forEach(function(name){
    var natureInfo=getFoodNatureTag(name);
    if(natureInfo&&natureInfo.nature==='热')hotCount++;
  });
  if(hotCount>=4)return 3; // high risk
  if(hotCount>=2)return 2; // moderate
  if(hotCount>=1)return 1; // mild
  return 0;
}

function recommendCoolingFoods(){
  return ['绿豆','冬瓜','苦瓜','西瓜','梨','菊花茶','莲藕','黄瓜','薄荷','银耳'].filter(function(){return Math.random()>0.5});
}

function renderShanghuoIndicator(member){
  if(!member)return'';
  var td=getTodayData(member.id);
  var score=getShanghuoScore(td.meals,1);
  var levels=[
    {cls:'level-none',icon:'❄️',label:'无上火风险',detail:'今日饮食清凉平衡'},
    {cls:'level-mild',icon:'🔥',label:'轻微上火倾向',detail:'有热性食物摄入，注意搭配凉性食材'},
    {cls:'level-moderate',icon:'🔥',label:'中度上火风险',detail:'热性食物较多，建议增加寒凉食物'},
    {cls:'level-high',icon:'🔥',label:'高度上火警告',detail:'热性食物过量，需立即清热降火'}
  ];
  var lvl=levels[score]||levels[0];
  var coolingHtml='';
  if(score>0){
    var cooling=recommendCoolingFoods();
    coolingHtml='<div class="shanghuo-cooling">'+cooling.map(function(f){return'<span class="food-chip">🧊 '+escapeHtml(f)+'</span>'}).join('')+'</div>';
  }
  return'<div class="shanghuo-indicator '+lvl.cls+'"><div class="shanghuo-icon-wrap">'+lvl.icon+'</div><div class="shanghuo-body"><div class="shanghuo-label">'+lvl.label+'</div><div class="shanghuo-detail">'+lvl.detail+'</div>'+coolingHtml+'</div></div>';
}

// ═══════════════════════════════════════════
//  SECTION 8B: Enhanced Food Search
// ═══════════════════════════════════════════
function smartFoodSearch(query,foods){
  if(!query||!query.trim())return foods.map(function(f){return{item:f,score:1}});
  var q=query.toLowerCase().trim();
  // Check aliases first
  var aliasMatch=FOOD_ALIASES[q];
  if(aliasMatch){var exact=foods.find(function(f){return f.name===aliasMatch});if(exact)return[{item:exact,score:1,alias:true}]}
  var results=[];
  foods.forEach(function(f){
    var name=f.name.toLowerCase();var score=0;
    // Exact match
    if(name===q){score=1;results.push({item:f,score:score,match:'exact'});return}
    // Contains match
    if(name.indexOf(q)>=0){score=Math.max(score,0.85-(name.length-q.length)*0.005);results.push({item:f,score:score,match:'contains'});return}
    // Partial word match (split Chinese names)
    var parts=name.match(/[一-鿿]+|[a-z0-9]+/g)||[];
    for(var i=0;i<parts.length;i++){
      if(parts[i].indexOf(q)>=0||q.indexOf(parts[i])>=0){score=Math.max(score,0.7);results.push({item:f,score:score,match:'partial'});break}
    }
    if(score>0)return;
    // Pinyin matching (simplified - check against aliases)
    for(var alias in FOOD_ALIASES){
      if(FOOD_ALIASES[alias]===f.name&&alias.indexOf(q)>=0){score=0.6;results.push({item:f,score:score,match:'alias'});break}
    }
    if(score>0)return;
    // Fuzzy/typo tolerance - character overlap
    var overlap=0;for(var j=0;j<q.length;j++){if(name.indexOf(q[j])>=0)overlap++}
    if(overlap>=q.length*0.7&&q.length>=2){score=0.5+(overlap/q.length)*0.2;results.push({item:f,score:score,match:'fuzzy'})}
  });
  // Sort by score descending, remove duplicates
  var seen={};var unique=[];
  results.sort(function(a,b){return b.score-a.score});
  results.forEach(function(r){if(!seen[r.item.name]){seen[r.item.name]=true;unique.push(r)}});
  return unique;
}

// ═══════════════════════════════════════════
//  SECTION 8C: Drug-Food Interaction Checker
// ═══════════════════════════════════════════
function checkDrugFoodInteractions(member,meals){
  if(!member||!member.medications||!member.medications.length)return[];
  if(!meals||meals.length===0)return[];
  var warnings=[];
  var allFoodNames=[];meals.forEach(function(ml){ml.foods.forEach(function(f){allFoodNames.push(f.name)})});
  member.medications.forEach(function(drug){
    var info=DRUG_FOOD_INTERACTIONS[drug];if(!info)return;
    Object.keys(info.riskFoods).forEach(function(riskFood){
      allFoodNames.forEach(function(foodName){
        if(foodName.indexOf(riskFood)>=0||riskFood.indexOf(foodName)>=0){
          warnings.push({drug:drug,icon:info.icon,food:foodName,risk:info.riskFoods[riskFood],advice:info.advice});
        }
      });
    });
  });
  return warnings;
}

// ═══════════════════════════════════════════
//  SECTION 9: Family Meal Plan v2 (Shared Table)
// ═══════════════════════════════════════════
function getCurrentNutrientsForMember(member){
  if(!member)return{cal:0,protein:0,fat:0,carbs:0,fiber:0};
  var td=getTodayData(member.id);
  var n={cal:0,protein:0,fat:0,carbs:0,fiber:0};
  if(!td.meals)return n;
  td.meals.forEach(function(ml){ml.foods.forEach(function(f){var p=f.portion||1;n.cal+=f.cal*p;n.protein+=f.protein*p;n.fat+=f.fat*p;n.carbs+=f.carbs*p;n.fiber+=f.fiber*p})});
  return n;
}

function renderFamilyRings(){
  var members=appData.family.members;
  if(!members||members.length===0)return'';
  var ringsHtml='';
  members.forEach(function(m){
    var n=getCurrentNutrientsForMember(m);
    var macros=calcMacros(m);
    var calPct=macros.cal>0?Math.min(1,n.cal/macros.cal):0;
    var cls=calPct>=0.8?'good':calPct>=0.5?'warning':'danger';
    var pctDisplay=Math.round(calPct*100);
    var circum=2*Math.PI*22;
    ringsHtml+='<div class="family-ring-item"><div class="ring-avatar">'+(m.avatar||'👤')+'</div><div class="ring-name">'+escapeHtml(m.name)+'</div><div class="ring-container"><svg class="ring-svg" viewBox="0 0 56 56"><circle class="ring-bg" cx="28" cy="28" r="22"/><circle class="ring-fill '+cls+'" cx="28" cy="28" r="22" stroke-dasharray="'+circum+'" stroke-dashoffset="'+(circum*(1-calPct))+'"/></svg><div class="ring-center-text">'+pctDisplay+'%</div></div></div>';
  });
  return'<div class="family-rings-grid">'+ringsHtml+'</div>';
}

function getFamilyCrossAnalysis(){
  var members=appData.family.members;
  if(members.length<2)return null;
  var results=[];
  var worstScore=100,worstMember=null;
  var allDeficiencies={protein:[],fiber:[],cal:[]};
  members.forEach(function(m){
    var n=getCurrentNutrientsForMember(m);var macros=calcMacros(m);
    var score=computeScore(m);
    if(score<worstScore){worstScore=score;worstMember=m}
    if(n.protein<macros.protein*0.5)allDeficiencies.protein.push(m.name);
    if(n.fiber<macros.fiber*0.5)allDeficiencies.fiber.push(m.name);
    if(macros.cal>0&&n.cal<macros.cal*0.4)allDeficiencies.cal.push(m.name);
  });
  if(worstMember&&worstScore<70){results.push({type:'warn',text:(worstMember.avatar||'👤')+' '+worstMember.name+' 评分最低('+worstScore+'分)，建议提高蛋白质和蔬菜摄入'})}
  if(allDeficiencies.protein.length>=2){results.push({type:'warn',text:allDeficiencies.protein.join('、')+' 蛋白质明显不足，建议多准备鱼/肉/豆制品'})}
  if(allDeficiencies.fiber.length>=2){results.push({type:'info',text:allDeficiencies.fiber.join('、')+' 膳食纤维不足，建议增加蔬菜水果比例'})}
  return results;
}

function generateFamilyMealPlan(){
  const members=appData.family.members;if(members.length===0)return null;
  const hasElder=members.some(m=>m.age>=60),hasSugar=members.some(m=>(m.healthTags||[]).includes('high_sugar_risk')||(m.chronicConditions||[]).includes('糖尿病'));
  const hasHtn=members.some(m=>(m.healthTags||[]).includes('hypertension')||(m.chronicConditions||[]).includes('高血压'));
  const hasLipid=members.some(m=>(m.healthTags||[]).includes('high_lipid')||(m.chronicConditions||[]).includes('高血脂'));
  const allFoods=getAllFoods();
  let compatibleFoods=allFoods.filter(f=>{
    if(hasElder&&(f.tags.includes('high_fat')||f.tags.includes('refined_carb')))return false;
    if(hasSugar&&f.carbs>30&&f.fiber<2)return false;
    if(hasHtn&&f.fat>15)return false;
    if(hasLipid&&f.fat>10)return false;
    return true;
  });
  if(compatibleFoods.length<5)compatibleFoods=[...allFoods];
  const breakfast=compatibleFoods.filter(f=>f.cal<200&&f.protein>=3).slice(0,3);
  const lunchCarb=compatibleFoods.find(f=>f.tags.includes('whole_grain')&&f.carbs>15)||allFoods.find(f=>f.name==='糙米饭150g');
  const lunchProtein=compatibleFoods.find(f=>f.protein>=18&&f.fat<12)||allFoods.find(f=>f.name==='鸡胸肉150g');
  const lunchVeg=compatibleFoods.find(f=>f.tags.includes('vegetable')&&f.fiber>=2)||allFoods.find(f=>f.name==='西兰花');
  const dinnerCarb=compatibleFoods.find(f=>f.carbs<25&&f.fiber>=3)||allFoods.find(f=>f.name==='紫薯');
  const dinnerProtein=compatibleFoods.find(f=>f.protein>=15&&f.fat<8)||allFoods.find(f=>f.name==='虾仁100g');
  const dinnerVeg=compatibleFoods.find(f=>f.tags.includes('vegetable')&&f.fiber>=2)||allFoods.find(f=>f.name==='菠菜');
  const tipsParts=[];if(hasSugar)tipsParts.push('控糖低GI');if(hasHtn)tipsParts.push('低盐');if(hasLipid)tipsParts.push('低脂');if(hasElder)tipsParts.push('软烂易消化');tipsParts.push('全家适宜');
  const allDishes=[...(breakfast.length>=2?breakfast:[allFoods.find(f=>f.name==='煮鸡蛋'),allFoods.find(f=>f.name==='燕麦粥')].filter(Boolean)),...[lunchCarb,lunchProtein,lunchVeg].filter(Boolean),...[dinnerCarb,dinnerProtein,dinnerVeg].filter(Boolean)];
  const memberNotes=members.map(m=>{
    var mht=m.healthTags||[];var mcc=m.chronicConditions||[];var mdr=m.dietaryRestrictions||[];
    const notes=[];if(mht.includes('hypertension')||mcc.includes('高血压'))notes.push('低盐清淡');
    if(mht.includes('high_sugar_risk')||mcc.includes('糖尿病'))notes.push('控糖少碳水');
    if(mht.includes('high_lipid')||mcc.includes('高血脂'))notes.push('低脂少油');
    if(m.age>=60)notes.push('细嚼慢咽');
    if(mdr.includes('vegetarian'))notes.push('素食');
    if(mdr.includes('halal'))notes.push('清真');
    return{name:m.name,avatar:m.avatar||'👤',notes:notes.length?notes.join('·'):'适量即可',id:m.id};
  });
  return{breakfast:(breakfast.length>=2?breakfast:[allFoods.find(f=>f.name==='煮鸡蛋'),allFoods.find(f=>f.name==='燕麦粥')].filter(Boolean)),lunch:[lunchCarb,lunchProtein,lunchVeg].filter(Boolean),dinner:[dinnerCarb,dinnerProtein,dinnerVeg].filter(Boolean),tips:tipsParts.join('·'),memberNotes,allDishes};
}

// ═══════════════════════════════════════════
//  SECTION 10: AI Features
// ═══════════════════════════════════════════
function buildMemberProfile(m){
  const bmi=calcBMI(m),macros=calcMacros(m);
  const diet=m.dietaryRestrictions?.length?`饮食限制:${m.dietaryRestrictions.join(',')}`:'';
  var conds=m.chronicConditions||[];
  var diseaseCtx='';
  if(conds.length>0&&conds[0]!=='无'){
    diseaseCtx=' | 慢病管理:'+conds.map(function(c){var cfg=DISEASE_CONFIG[c];return cfg?cfg.icon+' '+cfg.name:c}).join(',');
    var limits=getDiseaseLimits(m);
    if(limits.sodium<5000)diseaseCtx+='，限钠<'+limits.sodium+'mg';
    if(limits.saturatedFat<30)diseaseCtx+='，限饱和脂肪<'+limits.saturatedFat+'g';
    if(limits.addedSugar<50)diseaseCtx+='，限添加糖<'+limits.addedSugar+'g';
  }
  return `姓名:${m.name},年龄:${m.age}岁(${getAgeGroup(m)}),性别:${m.gender==='male'?'男':'女'},体重:${m.weight}kg,身高:${m.height}cm,BMI:${bmi},健康目标:${m.healthGoal},病史:${conds.join(',')||'无'}${diseaseCtx},${diet}日需:${macros.cal}kcal 蛋白质${macros.protein}g 脂肪${macros.fat}g 碳水${macros.carbs}g 纤维${macros.fiber}g`;
}
async function aiMealRecommendation(){
  if(!aiConfig.enabled||!aiConfig.apiKey){showToast('请先在设置中配置AI');return null}
  const m=getCurrentMember();if(!m)return null;
  const profile=buildMemberProfile(m),n=getCurrentNutrients(),macros=calcMacros(m);
  const prompt=`你是专业营养师。根据以下用户信息，推荐一日三餐（中式家常菜）。\n${profile}\n今日已摄入：热量${n.cal}kcal 蛋白质${n.protein}g 脂肪${n.fat}g 碳水${n.carbs}g 纤维${n.fiber}g\n目标：热量${macros.cal}kcal 蛋白质${macros.protein}g 脂肪${macros.fat}g 碳水${macros.carbs}g 纤维${macros.fiber}g\n请用JSON回复（不要markdown代码块）：\n{"breakfast":[{"name":"菜名","reason":"理由"}],"lunch":[{"name":"菜名","reason":"理由"}],"dinner":[{"name":"菜名","reason":"理由"}],"summary":"总评"}`;
  try{const content=await callAI([{role:'user',content:prompt}],0.8);return JSON.parse(content.replace(/```json|```/g,'').trim())}catch(e){console.error('AI推荐失败:',e);showToast('AI推荐失败，使用本地推荐');return null}
}
async function aiDietaryAnalysis(){
  if(!aiConfig.enabled||!aiConfig.apiKey){showToast('请先在设置中配置AI');return null}
  const m=getCurrentMember();if(!m)return null;
  const profile=buildMemberProfile(m),n=getCurrentNutrients(),macros=calcMacros(m),td=getTodayData(m.id);
  const mealsDesc=td.meals.map(ml=>`${ml.type}(${ml.time}):${ml.foods.map(f=>f.name).join('、')}`).join('; ')||'暂无记录';
  const prompt=`你是专业营养师。分析以下用户今日饮食。\n${profile}\n今日饮食：${mealsDesc}\n实际摄入：热量${n.cal}kcal 蛋白质${n.protein}g 脂肪${n.fat}g 碳水${n.carbs}g 纤维${n.fiber}g\n目标：热量${macros.cal}kcal 蛋白质${macros.protein}g 脂肪${macros.fat}g 碳水${macros.carbs}g 纤维${macros.fiber}g\n请用JSON回复（不要markdown代码块）：\n{"score":85,"good":["优点1"],"improvements":["问题1"],"suggestions":["建议1"]}`;
  try{const content=await callAI([{role:'user',content:prompt}],0.7);return JSON.parse(content.replace(/```json|```/g,'').trim())}catch(e){console.error('AI分析失败:',e);showToast('AI分析失败，使用本地评分');return null}
}
async function aiScenario(scenarioId){
  if(!aiConfig.enabled||!aiConfig.apiKey){showToast('请先在设置中配置AI');return null}
  const m=getCurrentMember();if(!m)return null;
  const scenario=SPECIAL_SCENARIOS.find(s=>s.id===scenarioId);if(!scenario)return null;
  const profile=buildMemberProfile(m);
  const prompt=`你是专业营养师。\n用户信息：${profile}\n\n${scenario.prompt}\n\n请用JSON回复（不要markdown代码块）：\n{"advice":["建议1","建议2","建议3"],"recommendedFoods":[{"name":"食物","cal":热量,"protein":蛋白质g,"fat":脂肪g,"carbs":碳水g,"fiber":纤维g,"reason":"推荐理由"}],"summary":"总结"}`;
  try{const content=await callAI([{role:'user',content:prompt}],0.8);return JSON.parse(content.replace(/```json|```/g,'').trim())}catch(e){console.error('场景AI失败:',e);return{advice:['AI服务暂不可用，请稍后重试'],recommendedFoods:[],summary:'请检查AI配置'}}
}
async function aiIngredientSwap(foodName){
  if(!aiConfig.enabled||!aiConfig.apiKey){
    const local=SWAP_RULES[foodName];if(local)return local;
    return['暂无替换建议，请配置AI获取智能替换'];
  }
  const m=getCurrentMember();if(!m)return[foodName];
  const profile=buildMemberProfile(m);
  const prompt=`你是专业营养师。用户想吃"${foodName}"，但需要考虑以下健康限制：\n${profile}\n请推荐3个更健康的替换食材，用JSON数组回复（不要markdown）：["替换1","替换2","替换3"]`;
  try{const content=await callAI([{role:'user',content:prompt}],0.7);const arr=JSON.parse(content.replace(/```json|```/g,'').trim());return Array.isArray(arr)?arr:[foodName]}catch(e){return SWAP_RULES[foodName]||[foodName]}
}

// ═══════════════════════════════════════════
//  SECTION 10B: AI Persona & Memory System
// ═══════════════════════════════════════════
function getPersonaPrefix(){
  var p=aiConfig.personality||{};
  var name=p.name||'小智';var avatar=p.avatar||'🤖';
  var style=p.greetingStyle||'warm';
  var styles={warm:'你叫'+name+'，是一位温暖贴心、像家人一样的私人营养管家。语气亲切活泼，善用生活化比喻，偶尔用"咱们"拉近距离。',professional:'你叫'+name+'，是一位严谨专业的临床营养师。语气客观精准，用数据说话，引用最新膳食指南。',humorous:'你叫'+name+'，是一位幽默风趣的营养段子手。用轻松玩笑把营养知识讲得有趣，善用食物拟人化和流行梗。'};
  return styles[style]||styles.warm;
}

function buildMemoryContext(){
  var mem=aiConfig.memory||{};var parts=[];
  if(mem.summary)parts.push('用户饮食概要：'+mem.summary);
  var prefs=mem.preferences||{};
  if(prefs.likes&&prefs.likes.length)parts.push('偏好食物：'+prefs.likes.join('、'));
  if(prefs.dislikes&&prefs.dislikes.length)parts.push('不喜欢的食物：'+prefs.dislikes.join('、'));
  if(prefs.allergies&&prefs.allergies.length)parts.push('过敏：'+prefs.allergies.join('、'));
  if(mem.insights&&mem.insights.length){
    var recent=mem.insights.slice(-3);
    parts.push('近期洞察：'+recent.map(function(i){return i.text||i}).join('；'));
  }
  var ctx=parts.join(' | ');
  return ctx.length>2000?ctx.slice(0,1997)+'...':ctx;
}

function updateMemory(interaction){
  if(!aiConfig.memory)aiConfig.memory={summary:'',preferences:{likes:[],dislikes:[],allergies:[]},feedbackLog:[],insights:[],lastInteraction:null};
  var mem=aiConfig.memory;
  mem.lastInteraction=Date.now();
  // Auto-summarize: every 8 interactions, compress feedback log into summary
  if(!mem.feedbackLog)mem.feedbackLog=[];
  mem.feedbackLog.push({time:Date.now(),type:interaction.type||'chat',summary:(interaction.summary||'').slice(0,200)});
  if(mem.feedbackLog.length>=8){
    var topics={};mem.feedbackLog.forEach(function(f){var t=f.type||'chat';topics[t]=(topics[t]||0)+1});
    var topTopics=Object.keys(topics).sort(function(a,b){return topics[b]-topics[a]}).slice(0,3);
    mem.summary='共'+mem.feedbackLog.length+'次交互，主要话题：'+topTopics.join('、')+'。'+(mem.summary||'');
    mem.feedbackLog=mem.feedbackLog.slice(-3);
  }
  saveAiConfig();
}

function proactiveCheck(member){
  var insights=[];
  var conds=member.chronicConditions||[];
  var td=getTodayData(member.id);
  var mealCount=td.meals.length;
  // Meal regularity
  if(mealCount===0&&new Date().getHours()>13)insights.push({icon:'⚠️',text:'今天还没用餐哦，需要我帮'+member.name+'推荐一份健康午餐吗？',action:'recommend'});
  // Water reminder
  if(td.water<(member.waterTarget||2000)*0.3&&new Date().getHours()>14)insights.push({icon:'💧',text:member.name+'今天饮水偏少，记得提醒TA多喝水~',action:'water'});
  // Disease-specific
  if(conds.includes('gout'))insights.push({icon:'🦶',text:'记得提醒'+member.name+'避免动物内脏和啤酒，多喝水帮助尿酸排泄。',action:'info'});
  if(conds.includes('hypertension')){
    var na=getSodiumEstimate(td.meals);
    if(na>1000)insights.push({icon:'🧂',text:member.name+'今日钠摄入约'+na+'mg，注意隐形盐陷阱（酱油、蚝油）。',action:'warn'});
  }
  if(conds.includes('diabetes')&&mealCount>0){
    var n=getNutrientsForMember(member.id);var macros=calcMacros(member);
    if(n.carbs>macros.carbs*0.8)insights.push({icon:'🩸',text:member.name+'今日碳水摄入偏高，注意餐后血糖波动。',action:'warn'});
  }
  // Age-based
  if(member.age>=60&&mealCount>0){
    var n=getNutrientsForMember(member.id);
    if(n.protein<member.weight*0.8)insights.push({icon:'💪',text:member.name+'蛋白质摄入可能不足，老年人更需要足量蛋白质维持肌肉。',action:'info'});
  }
  // Save insights
  if(!aiConfig.memory)aiConfig.memory={summary:'',preferences:{likes:[],dislikes:[],allergies:[]},feedbackLog:[],insights:[],lastInteraction:null};
  var existing=aiConfig.memory.insights||[];
  aiConfig.memory.insights=existing.filter(function(i){return Date.now()-i.time<7*86400000});
  insights.forEach(function(i){aiConfig.memory.insights.push({time:Date.now(),text:i.text,icon:i.icon,action:i.action})});
  if(insights.length>0)saveAiConfig();
  return insights;
}

function recordAIFeedback(rating,comment){
  if(!aiConfig.memory)aiConfig.memory={summary:'',preferences:{likes:[],dislikes:[],allergies:[]},feedbackLog:[],insights:[],lastInteraction:null};
  if(!aiConfig.memory.feedbackLog)aiConfig.memory.feedbackLog=[];
  aiConfig.memory.feedbackLog.push({time:Date.now(),type:'feedback',rating:rating,comment:(comment||'').slice(0,300)});
  saveAiConfig();
}

function updatePreferences(foodName,action){
  if(!aiConfig.memory)aiConfig.memory={summary:'',preferences:{likes:[],dislikes:[],allergies:[]},feedbackLog:[],insights:[],lastInteraction:null};
  var prefs=aiConfig.memory.preferences||{};
  if(!prefs.likes)prefs.likes=[];if(!prefs.dislikes)prefs.dislikes=[];
  if(action==='like'){
    prefs.dislikes=prefs.dislikes.filter(function(f){return f!==foodName});
    if(prefs.likes.indexOf(foodName)<0)prefs.likes.push(foodName);
    if(prefs.likes.length>30)prefs.likes=prefs.likes.slice(-30);
  }else if(action==='dislike'){
    prefs.likes=prefs.likes.filter(function(f){return f!==foodName});
    if(prefs.dislikes.indexOf(foodName)<0)prefs.dislikes.push(foodName);
    if(prefs.dislikes.length>30)prefs.dislikes=prefs.dislikes.slice(-30);
  }
  aiConfig.memory.preferences=prefs;
  saveAiConfig();
}

// ═══════════════════════════════════════════
//  SECTION 11: Photo Food Recognition (AI Vision)
// ═══════════════════════════════════════════
async function recognizeFoodFromPhoto(base64Image){
  if(!aiConfig.enabled||!aiConfig.apiKey){showToast('AI未配置，请先在设置中配置AI');return null}
  // Only OpenAI GPT-4V/gpt-4o and similar vision models support image input
  var model=aiConfig.model.toLowerCase();
  var isVisionModel=model.includes('gpt-4')||model.includes('vision')||model.includes('claude')||model.includes('gemini')||model.includes('qwen-vl');
  if(!isVisionModel){
    showToast('⚠️ 当前模型不支持视觉识别。建议使用 OpenAI GPT-4o 或支持图片的模型');
    return null;
  }
  try{
    var resp=await fetch(aiConfig.endpoint.trim().replace(/\/+$/,''),{
      method:'POST',
      headers:{'Content-Type':'application/json','Authorization':`Bearer ${aiConfig.apiKey}`},
      body:JSON.stringify({
        model:aiConfig.model,
        messages:[{role:'user',content:[
          {type:'text',text:'请识别这张图片中的食物，列出每种食物的名称和估算热量(kcal)。用JSON回复（不要markdown代码块）：[{"name":"食物名","cal":估算热量,"protein":估算蛋白质g,"fat":估算脂肪g,"carbs":估算碳水g,"fiber":估算纤维g}]'},
          {type:'image_url',image_url:{url:`data:image/jpeg;base64,${base64Image}`}}
        ]}],
        max_tokens:2048
      })
    });
    if(!resp.ok)throw new Error(`API ${resp.status}`);
    var data=await resp.json();
    var content=data.choices[0].message.content;
    return JSON.parse(content.replace(/```json|```/g,'').trim());
  }catch(e){
    console.error('视觉识别失败:',e);
    showToast('拍照识别失败，请尝试手动记录');
    return null;
  }
}

function openPhotoRecognition(){
  var input=document.getElementById('photoInput');if(!input)return;
  var handler=async function(){
    var file=this.files[0];if(!file)return;
    var reader=new FileReader();
    reader.onload=async function(){
      var base64=reader.result.split(',')[1];
      showPhotoResultModal(base64);
    };
    reader.readAsDataURL(file);
    this.value='';
  };
  input.onchange=handler;
  input.click();
}

function showPhotoResultModal(base64){
  const html=`<h3>📷 食物识别</h3>
    <img src="data:image/jpeg;base64,${base64}" class="photo-preview" alt="食物照片">
    <div id="visionResultArea"><div class="skeleton skeleton-card"></div><div class="skeleton skeleton-row"></div><div class="skeleton skeleton-row"></div></div>
    <button id="visionAddBtn" class="btn btn-primary btn-block" style="display:none;margin-top:12px;">✅ 添加到今日记录</button>`;
  const modal=showModal(html);
  recognizeFoodFromPhoto(base64).then(foods=>{
    if(foods&&foods.length){
      document.getElementById('visionResultArea').innerHTML=`<div class="apple-section-title">识别结果</div>${foods.map((f,i)=>`<div class="ai-vision-result"><div style="display:flex;justify-content:space-between;align-items:center;"><span style="font-weight:600;">${escapeHtml(f.name)}</span><span class="tag tag-green">${f.cal||'?'}卡路里</span></div><div style="font-size:var(--font-xs);color:var(--text-secondary);">蛋白${f.protein||0}g · 脂肪${f.fat||0}g · 碳水${f.carbs||0}g</div></div>`).join('')}`;
      const btn=document.getElementById('visionAddBtn');btn.style.display='';btn.onclick=()=>{addMeal('加餐',foods);modal.remove()};
    }else{
      document.getElementById('visionResultArea').innerHTML='<p style="text-align:center;color:var(--text-secondary);padding:16px;">未能识别食物，请手动记录</p>';
    }
  });
}

// ═══════════════════════════════════════════
//  SECTION 12: Ingredient Swap
// ═══════════════════════════════════════════
function showSwapModal(foodName,onReplace){
  const localSwaps=SWAP_RULES[foodName]||['暂无本地替换方案'];
  const html=`<h3>🔄 替换「${escapeHtml(foodName)}」</h3><div id="swapResultArea">${localSwaps.map(s=>`<div class="card" style="padding:12px;cursor:pointer;margin-bottom:8px;" data-swap="${escapeHtml(s)}"><span style="font-weight:600;">🍳 ${escapeHtml(s)}</span></div>`).join('')}<p style="font-size:var(--font-xs);color:var(--text-muted);text-align:center;">${aiConfig.enabled?'AI智能替换中...':'配置AI获取更精准替换'}</p></div>`;
  const modal=showModal(html);
  function bindSwapCards(){
    document.querySelectorAll('#swapResultArea .card').forEach(function(card){
      card.onclick=function(){
        var swap=card.dataset.swap;
        onReplace(swap);
        modal.remove();
        showToast('✅ 已替换为 '+swap);
      };
    });
  }
  bindSwapCards();
  if(aiConfig.enabled){
    aiIngredientSwap(foodName).then(function(swaps){
      if(swaps.length){
        var area=document.getElementById('swapResultArea');
        area.innerHTML=swaps.map(function(s){
          return '<div class="card" style="padding:12px;cursor:pointer;margin-bottom:8px;" data-swap="'+escapeHtml(s)+'"><span style="font-weight:600;">🍳 '+escapeHtml(s)+'</span></div>';
        }).join('');
        bindSwapCards();
      }
    });
  }
}

// ═══════════════════════════════════════════
//  SECTION 13: Operations (CRUD)
// ═══════════════════════════════════════════
function addMeal(type,foods){
  const td=getTodayData(appData.family.currentMemberId);
  td.meals.push({id:'meal_'+Date.now()+'_'+Math.random().toString(36).slice(2,6),type,foods:foods.map(f=>({...f})),time:new Date().toLocaleTimeString([],{hour:'2-digit',minute:'2-digit'})});
  saveData();saveDailyScore();renderAll();showToast(type+'已记录','success');spawnEmojiRain();haptic('medium');setTimeout(checkAndUnlockAchievements,500);
}
function deleteMeal(mealId){
  const td=getTodayData(appData.family.currentMemberId);
  const idx=td.meals.findIndex(m=>m.id===mealId);if(idx<0)return;
  const deleted=td.meals.splice(idx,1)[0];
  if(deleted){pushUndo(()=>{const td2=getTodayData(appData.family.currentMemberId);td2.meals.push(deleted);saveData();saveDailyScore();renderAll()},deleted,`已删除「${deleted.type}」`)}
  saveData();saveDailyScore();renderAll();
}
function addWater(ml){
  if(ml<=0)return;
  var td=getTodayData(appData.family.currentMemberId);var m=getCurrentMember();var dailyLimit=5000;
  if(td.water+ml>dailyLimit){showToast('⚠️ 单日饮水已达'+dailyLimit+'ml上限');return}
  if(ml>1000){showToast('单次最多添加1000ml');return}
  td.water=Math.max(0,(td.water||0)+ml);saveData();updateWaterUI();
  showToast('+'+ml+'ml 已记录','success');haptic('medium');
  setTimeout(function(){checkAndUnlockAchievements()},600);
}
// Update water UI without full re-render — avoids visual page flash
function updateWaterUI(){
  var td=getTodayData(appData.family.currentMemberId);
  var m=getCurrentMember();if(!m)return;
  var waterPct=Math.min(100,Math.round((td.water||0)/(m.waterTarget||2000)*100));
  var vals=document.querySelectorAll('.water-value');vals.forEach(function(el){el.textContent=(td.water||0)+'ml'});
  var fills=document.querySelectorAll('.water-progress-fill');fills.forEach(function(el){el.style.height=waterPct+'%'});
}
function clearTodayMeals(){
  showConfirm('确定清除今天所有饮食记录？',function(){
    const td=getTodayData(appData.family.currentMemberId);
    const backup=td.meals.slice();
    td.meals=[];td.water=0;saveData();renderAll();
    pushUndo(function(){td.meals=backup;saveData();renderAll()},backup,'已清除今日记录');
  });
}
function saveDailyScore(){
  if(isFamilyMode())return;const m=getCurrentMember();if(!m)return;
  var sc=computeScore(m);if(sc<0)return; // Don't save sentinel when no meals logged
  const day=todayStr();if(!appData.historyByMember[m.id])appData.historyByMember[m.id]={};
  appData.historyByMember[m.id][day]=sc;saveData();
}

// ═══════════════════════════════════════════
//  SECTION 14: Weight Tracking
// ═══════════════════════════════════════════
function logWeight(memberId,weight){
  if(!appData.weightLogs[memberId])appData.weightLogs[memberId]=[];
  appData.weightLogs[memberId].push({date:todayStr(),weight});
  if(appData.weightLogs[memberId].length>90)appData.weightLogs[memberId].shift();
  const m=appData.family.members.find(x=>x.id===memberId);if(m)m.weight=weight;saveData();
}
function getWeightHistory(memberId){return(appData.weightLogs[memberId]||[]).slice(-30)}

// ═══════════════════════════════════════════
//  SECTION 15: Meal Plans (Calendar)
// ═══════════════════════════════════════════
function getPlansForMember(memberId,date){if(!appData.mealPlans[memberId])return[];return appData.mealPlans[memberId][date]||[]}
function setPlansForMember(memberId,date,plans){if(!appData.mealPlans[memberId])appData.mealPlans[memberId]={};appData.mealPlans[memberId][date]=plans;saveData()}
function getUpcomingPlans(memberId,days=7){const plans=[];for(let i=0;i<days;i++){const d=new Date(Date.now()+i*86400000).toISOString().slice(0,10);const p=getPlansForMember(memberId,d);if(p.length)plans.push({date:d,plans:p})}return plans}

// ═══════════════════════════════════════════
//  SECTION 16: Shopping List Generator
// ═══════════════════════════════════════════
function generateShoppingList(plan){
  if(!plan)return[];const allFoods=[...(plan.breakfast||[]),...(plan.lunch||[]),...(plan.dinner||[])];
  const categories={'🥬 蔬菜':[],'🥩 肉蛋水产':[],'🍚 主食':[],'🥛 饮品':[],'🥑 其他':[]};const seen=new Set();
  allFoods.forEach(f=>{if(seen.has(f.name))return;seen.add(f.name);const cat=FOOD_CAT_MAP[f.name]||'snack';if(cat==='vegetable')categories['🥬 蔬菜'].push(f.name);else if(cat==='protein')categories['🥩 肉蛋水产'].push(f.name);else if(cat==='staple')categories['🍚 主食'].push(f.name);else if(cat==='drink')categories['🥛 饮品'].push(f.name);else categories['🥑 其他'].push(f.name)});
  return Object.entries(categories).filter(([,items])=>items.length>0);
}

// ═══════════════════════════════════════════
//  SECTION 17: Toast & Modal
// ═══════════════════════════════════════════
function haptic(style){
  if(appSettings.a11y==='elderly')return;
  if(!('vibrate' in navigator))return;
  try{
    switch(style){
      case'light':navigator.vibrate(10);break;
      case'medium':navigator.vibrate(20);break;
      case'success':navigator.vibrate([10,50,10]);break;
      case'warning':navigator.vibrate([30,30,30]);break;
      case'heavy':navigator.vibrate([15,30,15,30,30]);break;
    }
  }catch(e){}
}

var shownHints={};
function showFeatureHint(featureId,msg,anchorEl,duration){
  try{var key='nghint_'+featureId;if(shownHints[key])return;if(localStorage.getItem(key))return;
  shownHints[key]=true;localStorage.setItem(key,'1');
  var hint=document.createElement('div');hint.className='feature-hint';
  hint.innerHTML='<span>'+escapeHtml(msg)+'</span><button class="feature-hint-dismiss">✕</button>';
  hint.onclick=function(){hint.remove()};
  hint.querySelector('.feature-hint-dismiss').onclick=function(e){e.stopPropagation();hint.remove()};
  document.body.appendChild(hint);
  if(anchorEl){var rect=anchorEl.getBoundingClientRect();hint.style.top=(rect.bottom+8)+'px';hint.style.left=Math.max(8,rect.left)+'px'}
  else{hint.style.top='50%';hint.style.left='50%';hint.style.transform='translate(-50%,-50%)'}
  if(duration)setTimeout(function(){if(hint.parentNode)hint.remove()},duration);
  }catch(e){}
}
function showToast(msg,type){
  type=type||'info';
  var icons={success:'✅',error:'❌',warning:'⚠️',info:'ℹ️'};
  var durations={success:2200,error:3000,warning:3000,info:2200};
  var t=document.createElement('div');
  t.className='toast toast-'+type;
  t.innerHTML='<span class="toast-icon">'+(icons[type]||icons.info)+'</span> '+msg;
  var tc=$('toastContainer');if(!tc)return;
  tc.appendChild(t);
  requestAnimationFrame(function(){
    requestAnimationFrame(function(){t.classList.add('show')});
  });
  setTimeout(function(){
    t.classList.remove('show');
    setTimeout(function(){t.remove()},350);
  },durations[type]||2200);
}

function showModal(html,extraClass){
  var ph=$('modalPlaceholder');
  ph.innerHTML='<div class="modal-overlay"><div class="modal '+(extraClass||'')+'">'+html+'<button id="modalCloseBtn" class="btn btn-outline btn-sm" style="margin-top:12px;">关闭</button></div></div>';
  var overlay=ph.querySelector('.modal-overlay');
  overlay.querySelector('#modalCloseBtn').onclick=function(){overlay.remove()};
  overlay.onclick=function(e){if(e.target===overlay)overlay.remove()};
  return overlay;
}
// Apple-style confirmation dialog (replaces native confirm())
function showConfirm(msg,onConfirm){
  const html=`<div style="text-align:center;padding:8px 0;"><p style="font-size:var(--font-md);margin-bottom:16px;">${escapeHtml(msg)}</p><div style="display:flex;gap:10px;"><button id="confirmCancelBtn" class="btn btn-outline btn-sm" style="flex:1;">取消</button><button id="confirmOkBtn" class="btn btn-primary btn-sm" style="flex:1;">确认</button></div></div>`;
  const overlay=showModal(html);
  overlay.querySelector('#confirmCancelBtn').onclick=function(){overlay.remove()};
  overlay.querySelector('#confirmOkBtn').onclick=function(){overlay.remove();if(onConfirm)onConfirm()};
}

// ═══════════════════════════════════════════
//  SECTION 18: Food Selector Modal (with portions)
// ═══════════════════════════════════════════
window.showFoodSelectorModal = function(type) {
  const m=getCurrentMember();const allFoods=filterFoodsByDiet(getAllFoods(),m);
  const activeCat={current:'all'};
  function filterFoods(cat){activeCat.current=cat;document.querySelectorAll('.food-cat-tab').forEach(t=>t.classList.toggle('active',t.dataset.cat===cat));document.querySelectorAll('#foodSelectGrid .food-glass-btn').forEach(btn=>{const foodCat=FOOD_CAT_MAP[btn.dataset.name]||'snack';btn.style.display=cat==='all'?'':foodCat===cat?'':'none'})}
  const catTabs=Object.entries(FOOD_CATEGORIES).map(([k,v])=>`<button class="food-cat-tab${k==='all'?' active':''}" data-cat="${k}">${v}</button>`).join('');
  const foodsHtml=allFoods.map(f=>`<button class="food-glass-btn" data-name="${escapeHtml(f.name)}" data-cal="${f.cal}" data-protein="${f.protein}" data-fat="${f.fat}" data-carbs="${f.carbs}" data-fiber="${f.fiber}">${escapeHtml(f.name)}<span class="cal-badge">${f.cal}卡路里</span></button>`).join('');
  const mealTypes=['早餐','午餐','晚餐','加餐'];const typeOptions=mealTypes.map(t=>`<option ${t===type?'selected':''}>${t}</option>`).join('');
  const html=`<h3 style="margin-bottom:12px;">🍽️ 记录饮食</h3>
    <div class="apple-input-group"><span class="input-icon">🍴</span><select id="mealTypeSelect">${typeOptions}</select></div>
    <div class="food-selector-scroll"><div class="apple-input-group"><span class="input-icon">🔍</span><input id="foodSearchInput" placeholder="搜索食物(拼音/模糊/纠错)..." autocomplete="off"><div class="search-suggestions" id="searchSuggestions"></div></div>
    <div class="food-cat-tabs">${catTabs}</div>
    <div class="food-select-grid" id="foodSelectGrid">${foodsHtml}</div><div id="foodNoResults" style="display:none;text-align:center;padding:16px;color:var(--text-muted);font-size:var(--font-sm);">🔍 未找到匹配食物</div></div>
    <div id="selectedPreview" style="margin:10px 0;background:var(--bg-input);backdrop-filter:blur(8px);border-radius:16px;padding:10px;font-size:var(--font-sm);min-height:36px;"></div>
    <div style="display:flex;gap:8px;"><button id="confirmMealBtn" class="btn btn-primary btn-block">✅ 确认添加</button><button id="addCustomFoodBtn" class="btn btn-outline btn-sm">➕ 自定义</button></div>`;
  const modal=showModal(html);const selected=[];
  function updatePreview(){
    document.getElementById('selectedPreview').innerHTML=selected.length>0?selected.map(s=>{const p=s.portion||1;const prefix=p!==1?`${p}x `:'';return `<div class="portion-row"><span style="flex:1;">${prefix}${escapeHtml(s.name)}(${Math.round(s.cal*p)}卡路里)</span><button class="portion-preset${p===0.5?' active':''}" data-idx="${selected.indexOf(s)}" data-p="0.5">½</button><button class="portion-preset${p===1?' active':''}" data-idx="${selected.indexOf(s)}" data-p="1">1x</button><button class="portion-preset${p===1.5?' active':''}" data-idx="${selected.indexOf(s)}" data-p="1.5">1.5</button><button class="portion-preset${p===2?' active':''}" data-idx="${selected.indexOf(s)}" data-p="2">2x</button><button class="btn btn-outline btn-sm" data-idx="${selected.indexOf(s)}" style="padding:2px 8px;font-size:0.6rem;min-height:24px;">✕</button></div>`}).join(''):'<span style="color:var(--text-secondary);">点击食物进行多选，选择后可调份量</span>';
    document.querySelectorAll('.portion-preset').forEach(btn=>{btn.onclick=()=>{const idx=parseInt(btn.dataset.idx);if(selected[idx]){selected[idx].portion=parseFloat(btn.dataset.p);updatePreview()}}});
    document.querySelectorAll('#selectedPreview .btn-outline').forEach(btn=>{btn.onclick=()=>{const idx=parseInt(btn.dataset.idx);const name=selected[idx]?.name;selected.splice(idx,1);document.querySelectorAll('#foodSelectGrid .food-glass-btn').forEach(b=>{if(b.dataset.name===name)b.classList.remove('selected')});updatePreview()}});
  }
  updatePreview();
  var searchTimer=null;
  document.getElementById('foodSearchInput').addEventListener('input',function(){
    var self=this;var q=self.value;var sugBox=document.getElementById('searchSuggestions');
    clearTimeout(searchTimer);
    if(!q||q.length<1){sugBox.classList.remove('show');sugBox.innerHTML='';
      // Show all when empty
      document.querySelectorAll('#foodSelectGrid .food-glass-btn').forEach(function(b){b.style.display=''});
      return;
    }
    searchTimer=setTimeout(function(){
      var results=smartFoodSearch(q,allFoods);
      // Show suggestions dropdown
      if(results.length>0){
        sugBox.innerHTML=results.slice(0,8).map(function(r){
          var name=r.item.name;var cal=r.item.cal;
          // Highlight matching portion
          var displayName=escapeHtml(name);
          return '<div class="search-suggestion-item" data-name="'+escapeHtml(name)+'"><span class="sug-icon">🍽️</span><span class="sug-name">'+displayName+'</span><span class="sug-cal">'+cal+'卡路里</span></div>';
        }).join('');
        sugBox.classList.add('show');
        // Bind suggestion clicks
        sugBox.querySelectorAll('.search-suggestion-item').forEach(function(si){si.onclick=function(){
          var name=si.dataset.name;var food=allFoods.find(function(f){return f.name===name});if(!food)return;
          var idx=selected.findIndex(function(s){return s.name===name});
          if(idx>=0){selected.splice(idx,1);document.querySelectorAll('#foodSelectGrid .food-glass-btn').forEach(function(b){if(b.dataset.name===name)b.classList.remove('selected')})}
          else{selected.push({name:food.name,cal:food.cal,protein:food.protein,fat:food.fat,carbs:food.carbs,fiber:food.fiber,portion:1});document.querySelectorAll('#foodSelectGrid .food-glass-btn').forEach(function(b){if(b.dataset.name===name)b.classList.add('selected')})}
          updatePreview();self.value='';sugBox.classList.remove('show');sugBox.innerHTML='';
        }});
      }else{sugBox.classList.remove('show');sugBox.innerHTML=''}
      // Filter grid by search results
      var resultNames=results.map(function(r){return r.item.name});
      document.querySelectorAll('#foodSelectGrid .food-glass-btn').forEach(function(btn){
        btn.style.display=resultNames.indexOf(btn.dataset.name)>=0?'':'none';
      });
      var nr=document.getElementById('foodNoResults');
      if(nr)nr.style.display=q&&results.length===0?'block':'none';
    },150);
  });
  // Hide suggestions on blur
  document.getElementById('foodSearchInput').addEventListener('blur',function(){setTimeout(function(){var sb=document.getElementById('searchSuggestions');if(sb)sb.classList.remove('show')},200)});
  document.querySelectorAll('.food-cat-tab').forEach(tab=>{tab.onclick=()=>filterFoods(tab.dataset.cat)});
  document.querySelectorAll('#foodSelectGrid .food-glass-btn').forEach(btn=>{btn.onclick=()=>{const name=btn.dataset.name;const food=allFoods.find(f=>f.name===name);if(!food)return;const idx=selected.findIndex(s=>s.name===name);if(idx>=0){selected.splice(idx,1);btn.classList.remove('selected')}else{selected.push({...food,portion:1});btn.classList.add('selected')}updatePreview()}});
  document.getElementById('confirmMealBtn').onclick=()=>{if(selected.length===0)return showToast('请至少选择一种食物');addMeal(document.getElementById('mealTypeSelect').value,selected);modal.remove()};
  document.getElementById('addCustomFoodBtn').onclick=()=>{modal.remove();showAddCustomFoodModal()};
};

function showAddCustomFoodModal(){
  const html=`<h3>➕ 自定义食物</h3>
    <div class="apple-input-group"><span class="input-icon">🍜</span><input id="customName" placeholder="食物名称"></div>
    <div class="apple-input-group"><span class="input-icon">🔥</span><input id="customCal" type="number" placeholder="热量" step="1"><span class="unit">卡路里</span></div>
    <div class="apple-input-group"><span class="input-icon">🥩</span><input id="customProtein" type="number" placeholder="蛋白质" step="0.1"><span class="unit">g</span></div>
    <div class="apple-input-group"><span class="input-icon">🧈</span><input id="customFat" type="number" placeholder="脂肪" step="0.1"><span class="unit">g</span></div>
    <div class="apple-input-group"><span class="input-icon">🍚</span><input id="customCarbs" type="number" placeholder="碳水化合物" step="0.1"><span class="unit">g</span></div>
    <div class="apple-input-group"><span class="input-icon">🌾</span><input id="customFiber" type="number" placeholder="膳食纤维" step="0.1"><span class="unit">g</span></div>
    <button id="saveCustomFoodBtn" class="btn btn-primary btn-block">保存自定义食物</button>`;
  const modal=showModal(html);
  document.getElementById('saveCustomFoodBtn').onclick=()=>{const name=document.getElementById('customName').value.trim();if(!name)return showToast('请输入食物名称');const food={name,cal:parseFloat(document.getElementById('customCal').value)||0,protein:parseFloat(document.getElementById('customProtein').value)||0,fat:parseFloat(document.getElementById('customFat').value)||0,carbs:parseFloat(document.getElementById('customCarbs').value)||0,fiber:parseFloat(document.getElementById('customFiber').value)||0,tags:[],dietaryTags:[]};customFoods.push(food);saveCustomFoods();modal.remove();showToast(`✅ 已添加：${name}`)};
}

// ═══════════════════════════════════════════
//  SECTION 19: AI Result Modals
// ═══════════════════════════════════════════
function showAiMealResultModal(result){
  var cards=[];
  var idx=0;
  ['breakfast','lunch','dinner'].forEach(function(meal){
    var emoji=meal==='breakfast'?'🌅':meal==='lunch'?'☀️':'🌙';
    var color=meal==='breakfast'?'var(--family-accent)':meal==='lunch'?'var(--orange)':'var(--purple)';
    var label=meal==='breakfast'?'早餐':meal==='lunch'?'午餐':'晚餐';
    var foods=result[meal]||[];
    if(foods.length)cards.push(`<div class="ai-response-card ai-stagger-item" style="padding:12px;border-radius:16px;margin:12px 0;animation-delay:${idx++*0.08}s;"><p style="font-weight:700;color:${color};">${emoji} ${label}</p>${foods.map(function(f){return`<p style="font-size:var(--font-sm);">🍳 <b>${escapeHtml(f.name)}</b> — ${escapeHtml(f.reason||'')}</p>`}).join('')}</div>`);
  });
  if(result.summary)cards.push(`<div class="card ai-card ai-stagger-item" style="animation-delay:${idx++*0.08}s;"><span class="tag tag-purple">💡 ${escapeHtml(result.summary)}</span></div>`);
  var html=`<h3>🤖 AI 智能推荐</h3><div class="ai-stagger-container">${cards.join('')}</div><div style="margin-top:12px;display:flex;align-items:center;gap:8px;justify-content:center;"><span style="font-size:var(--font-xs);color:var(--text-muted);">这个推荐有用吗？</span><button class="btn btn-outline btn-sm ai-feedback-btn" data-rating="1">👍</button><button class="btn btn-outline btn-sm ai-feedback-btn" data-rating="0">👎</button></div>`;
  const modal=showModal(html);
  modal.querySelectorAll('.ai-feedback-btn').forEach(function(btn){btn.onclick=function(){recordAIFeedback(parseInt(btn.dataset.rating),'');btn.parentNode.innerHTML='<span style="font-size:var(--font-xs);color:var(--text-muted);">感谢反馈!</span>'}});
}
function showAiAnalysisResultModal(result){
  var ri=getRatingInfo(result.score);
  var delay=0,items=[];
  items.push('<div style="text-align:center;margin:16px 0;" class="ai-stagger-item" style="animation-delay:'+(delay++*0.1)+'s"><div class="ai-score-reveal" style="font-size:var(--font-3xl);font-weight:800;color:'+ri.color+';">'+result.score+'</div><div class="rating-badge '+ri.grade+'" style="margin-top:4px;">'+ri.emoji+' '+ri.label+'</div></div>');
  if((result.good||[]).length) items.push('<div class="card ai-stagger-item" style="background:var(--rating-green-bg);animation-delay:'+(delay++*0.1)+'s;"><p style="font-weight:700;color:var(--rating-green);">✅ 做得好的</p>'+result.good.map(function(g){return'<p style="font-size:var(--font-sm);">• '+escapeHtml(g)+'</p>'}).join('')+'</div>');
  if((result.improvements||[]).length) items.push('<div class="card ai-stagger-item" style="background:var(--rating-yellow-bg);animation-delay:'+(delay++*0.1)+'s;"><p style="font-weight:700;color:var(--rating-yellow);">⚠️ 需要改进</p>'+result.improvements.map(function(g){return'<p style="font-size:var(--font-sm);">• '+escapeHtml(g)+'</p>'}).join('')+'</div>');
  if((result.suggestions||[]).length) items.push('<div class="card ai-response-card ai-stagger-item" style="animation-delay:'+(delay++*0.1)+'s;"><p style="font-weight:700;color:var(--family-accent);">💡 建议</p>'+result.suggestions.map(function(g){return'<p style="font-size:var(--font-sm);">• '+escapeHtml(g)+'</p>'}).join('')+'</div>');
  var analysisHtml='<h3>📋 AI 饮食分析</h3><div class="ai-stagger-container">'+items.join('')+'</div><div style="margin-top:12px;display:flex;align-items:center;gap:8px;justify-content:center;"><span style="font-size:var(--font-xs);color:var(--text-muted);">分析有帮助吗？</span><button class="btn btn-outline btn-sm ai-feedback-btn" data-rating="1">👍</button><button class="btn btn-outline btn-sm ai-feedback-btn" data-rating="0">👎</button></div>';
  var overlay=showModal(analysisHtml);
  overlay.querySelectorAll('.ai-feedback-btn').forEach(function(btn){btn.onclick=function(){recordAIFeedback(parseInt(btn.dataset.rating),'');btn.parentNode.innerHTML='<span style="font-size:var(--font-xs);color:var(--text-muted);">感谢反馈!</span>'}});
}
function showScenarioResultModal(scenario,result){
  const hasFoods=(result.recommendedFoods||[]).length>0;
  const cards=[];let cardIdx=0;
  if(result.summary)cards.push(`<div class="card ai-card scenario-card" style="animation-delay:${cardIdx++*0.06}s"><span class="tag tag-purple">💡 ${escapeHtml(result.summary)}</span></div>`);
  if((result.advice||[]).length)cards.push(`<div class="card scenario-card" style="background:var(--rating-green-bg);animation-delay:${cardIdx++*0.06}s"><p style="font-weight:700;">📋 专业建议</p>${result.advice.map(a=>`<p style="font-size:var(--font-sm);">• ${escapeHtml(a)}</p>`).join('')}</div>`);
  if(hasFoods)cards.push(`<div class="card ai-response-card scenario-card" style="animation-delay:${cardIdx++*0.06}s"><p style="font-weight:700;">🍽️ 推荐食物</p>${result.recommendedFoods.map(f=>`<p style="font-size:var(--font-sm);">🍳 <b>${escapeHtml(f.name)}</b> — ${escapeHtml(f.reason||'')}</p>`).join('')}</div>`);
  if(hasFoods)cards.push(`<button class="btn btn-primary btn-block scenario-card" id="adoptScenarioBtn" style="animation-delay:${cardIdx*0.06}s;margin-top:8px;">✅ 采用推荐食物</button>`);
  const html=`<h3>${scenario.icon} ${escapeHtml(scenario.label)}模式</h3><div class="ai-stagger-container">${cards.join('')}</div>`;
  const modal=showModal(html);
  if(hasFoods){
    document.getElementById('adoptScenarioBtn').onclick=function(){
      addMeal('加餐',result.recommendedFoods.map(function(f){return{name:f.name,cal:f.cal||100,protein:f.protein||5,fat:f.fat||2,carbs:f.carbs||10,fiber:f.fiber||1,portion:1}}));
      modal.remove();showToast('✅ 已采用推荐食物');
    };
  }
}
// ═══════════════════════════════════════════
//  SECTION 20: Weight Log Modal
// ═══════════════════════════════════════════
function showWeightModal(){
  const m=getCurrentMember();if(!m)return;const history=getWeightHistory(m.id);
  const historyHtml=history.length?history.slice(-10).reverse().map(h=>`<div style="display:flex;justify-content:space-between;padding:6px 0;border-bottom:1px solid var(--border);font-size:var(--font-sm);"><span>${h.date}</span><span style="font-weight:600;">${h.weight}kg</span></div>`).join(''):'<p style="text-align:center;color:var(--text-secondary);padding:12px;">暂无体重记录</p>';
  const html=`<h3>⚖️ 体重追踪 · ${escapeHtml(m.name)}</h3><div class="apple-section-title">今日体重</div><div class="apple-input-group"><span class="input-icon">⚖️</span><input id="weightInput" type="number" step="0.1" value="${m.weight}" placeholder="体重"><span class="unit">kg</span></div><div class="apple-section-title">目标体重: ${m.targetWeight||m.weight}kg</div><button id="saveWeightBtn" class="btn btn-primary btn-block">📝 记录体重</button>${history.length>1?`<div class="weight-chart-wrap" style="margin-top:16px;"><canvas id="weightTrendChart"></canvas></div>`:''}<div style="margin-top:12px;"><div class="apple-section-title">最近记录</div>${historyHtml}</div>`;
  const modal=showModal(html);
  document.getElementById('saveWeightBtn').onclick=()=>{const w=parseFloat(document.getElementById('weightInput').value);if(!w||w<20||w>300){showToast('请输入合理体重(20-300kg)');return}logWeight(m.id,w);modal.remove();showToast(`✅ 体重已记录: ${w}kg`);renderAll()};
  if(history.length>1){setTimeout(()=>{const canvas=document.getElementById('weightTrendChart');if(!canvas)return;if(weightChartInstance)weightChartInstance.destroy();weightChartInstance=new Chart(canvas,{type:'line',data:{labels:history.map(h=>h.date.slice(5)),datasets:[{label:'体重(kg)',data:history.map(h=>h.weight),borderColor:'#22c55e',backgroundColor:'rgba(34,197,94,0.1)',fill:true,tension:0.4,pointRadius:4},{label:'目标(kg)',data:Array(history.length).fill(m.targetWeight||m.weight),borderColor:'#94a3b8',borderDash:[5,5],pointRadius:0,fill:false}]},options:{responsive:true,maintainAspectRatio:false,plugins:{legend:{position:'bottom',labels:{boxWidth:12,padding:12}}},scales:{y:{grace:'5%'}}}})},200)}
}

// ═══════════════════════════════════════════
//  SECTION 21: Render — Home
// ═══════════════════════════════════════════
function renderTodayMealsSummary(memberId){
  var mealOrder={'早餐':0,'午餐':1,'晚餐':2,'加餐':3};
  var mealIcons={'早餐':'🌅','午餐':'☀️','晚餐':'🌙','加餐':'🍪'};
  var td=getTodayData(memberId);
  var meals=(td.meals||[]).slice().sort(function(a,b){return (mealOrder[a.type]||4)-(mealOrder[b.type]||4)});
  if(!meals.length){
    return '<div class="card stagger-in" id="todayMealsCard"><div class="card-title">🍽️ 今日饮食</div><div class="empty-state" style="padding:12px 0;"><div class="empty-icon" style="font-size:2rem;">🍴</div><p style="font-size:var(--font-xs);">今天还没记录饮食，点击下方按钮开始</p></div></div>';
  }
  var totalCal=0;
  var mealsHtml=meals.map(function(ml){
    var mlCal=ml.foods.reduce(function(s,f){return s+(f.cal*(f.portion||1))},0);
    totalCal+=mlCal;
    var foodsHtml=ml.foods.map(function(f){
      var portionLabel=f.portion&&f.portion!==1?f.portion+'份 ':'';
      return '<span class="food-chip">'+portionLabel+escapeHtml(f.name)+'<span class="cal-badge">'+Math.round(f.cal*(f.portion||1))+'</span></span>';
    }).join('');
    return '<div class="meal-card" style="margin:8px 0;"><div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:4px;"><span style="font-weight:var(--font-weight-semibold);font-size:var(--font-sm);">'+(mealIcons[ml.type]||'🍽️')+' '+escapeHtml(ml.type)+'</span><span style="font-size:var(--font-xs);color:var(--text-secondary);">'+mlCal+' 卡路里</span></div><div style="display:flex;flex-wrap:wrap;gap:4px;">'+foodsHtml+'</div></div>';
  }).join('');
  return '<div class="card stagger-in" id="todayMealsCard"><div class="card-title">🍽️ 今日饮食 <span style="font-weight:var(--font-weight-normal);font-size:var(--font-xs);color:var(--text-secondary);margin-left:4px;">共'+totalCal+'卡路里</span></div>'+mealsHtml+'</div>';
}

function renderHome(){
  if(isFamilyMode()){renderFamilyHome();return}
  const m=getCurrentMember();if(!m){document.getElementById('view-home').innerHTML='<div class="card empty-state"><div class="empty-icon">👤</div><p>请选择成员</p></div>';return}
  const bmi=calcBMI(m),tdee=calcTDEE(m),n=getCurrentNutrients(),score=computeScore(m),ri=getRatingInfo(score);
  const feedback=getScoreFeedback(score,n,calcMacros(m));
  const td=getTodayData(m.id),waterPct=Math.min(100,Math.round((td.water||0)/(m.waterTarget||2000)*100)),seasonal=getSeasonalBoost();
  const ageAdvice=getAgeGroupAdvice(m);
  // Check today's plan
  const todayPlan=getPlansForMember(m.id,todayStr());
  const planHtml=todayPlan.length?`<div class="card" style="border-left:4px solid var(--family-accent);"><div style="font-size:var(--font-sm);">📆 今日计划: ${todayPlan.map(p=>`<span class="food-chip">${escapeHtml(p.name)}</span>`).join('')}<button class="btn btn-outline btn-sm" id="execPlanBtn" style="margin-left:8px;">执行</button></div></div>`:'';
  document.getElementById('view-home').innerHTML=`${planHtml}
    <div class="card card-hero hero-${ri.grade}" style="text-align:center;">
      <div class="count-up"><div class="score-display" id="homeScoreDisplay" style="color:${ri.color};">${score<0?'暂无数据':score}</div></div>
      <div class="rating-badge ${ri.grade}" style="margin:4px auto;">${ri.emoji} ${ri.label}</div>
      <div style="font-weight:600;margin-top:4px;">${escapeHtml(m.name)} · 膳食评分</div>
      <div style="margin-top:8px;font-size:var(--font-sm);color:var(--text-secondary);">BMI ${bmi} | 日需 ${tdee}卡路里 | ${seasonal.emoji} ${seasonal.label}</div>
      ${feedback.length?`<div style="margin-top:8px;font-size:var(--font-xs);color:var(--text-secondary);">${feedback.slice(0,2).map(f=>'💬 '+f).join('<br>')}</div>`:''}
      <div style="margin-top:6px;font-size:var(--font-xs);color:var(--text-muted);">💡 ${ageAdvice}</div>
    </div>
    <div class="card stagger-in" id="scoreBreakdownCard"><div class="card-title">📊 评分明细</div>${score>=0?renderScoreBreakdown():'<p style="color:var(--text-muted);font-size:var(--font-sm);">记录今日饮食后显示评分明细</p>'}</div>
    ${renderTodayMealsSummary(m.id)}
    <div class="card"><div class="card-title">💧 饮水</div><div style="display:flex;justify-content:space-between;"><span class="water-value">${td.water||0}ml</span><span>${m.waterTarget||2000}ml</span></div><div class="progress-bar water-wave-wrap"><div class="water-wave-fill water-progress-fill" style="height:${waterPct}%;"></div></div><div class="water-row"><button class="water-btn add-water" data-ml="100">+100ml</button><button class="water-btn add-water" data-ml="200">+200ml</button><button class="water-btn add-water" data-ml="500">+500ml</button></div><div class="water-custom-row"><input type="number" class="water-custom-input" id="waterCustomInput" placeholder="自定义" min="50" max="1000" step="10" value="250"><button class="water-custom-btn" id="waterCustomBtn">+自定义</button></div></div>
    <div class="grid-2"><button class="btn btn-primary" id="quickAddMealBtn">➕ 快速记录</button><button class="btn btn-outline" id="goAiBtn">🤖 AI智能</button></div>`;
  bindHomeEvents();
  staggerCards();
  if(appSettings.aiMode)injectAIHomeCards();
  if(score<0){setTimeout(function(){var sc=document.getElementById('homeScoreDisplay');if(sc)showFeatureHint('no_data','记录今日饮食后，这里会显示您的膳食评分。点击「快速记录」开始吧！',sc,8000)},600)}
  if(todayPlan.length&&$('execPlanBtn')){$('execPlanBtn').onclick=function(){addMeal('加餐',todayPlan.map(function(p){return{...p,portion:1}}));renderHome()}}
}
function injectAIHomeCards(){
  var homeView=document.getElementById('view-home');if(!homeView)return;
  var grid2=homeView.querySelector('.grid-2');if(!grid2)return;
  var section=document.createElement('div');section.className='ai-mode-section';
  section.innerHTML='<div style="display:flex;align-items:center;gap:6px;margin-bottom:8px;"><span style="font-size:1.2rem;">🤖</span><span style="font-weight:var(--font-weight-bold);font-size:var(--font-sm);color:var(--purple);">AI智能模式</span><span class="ai-mode-badge">ON</span></div>'+
    '<div class="grid-2">'+
      '<div class="card ai-mode-card stagger-in" id="aiHomeRecommendCard" style="cursor:pointer;"><div style="font-size:2rem;text-align:center;">🤖</div><div class="card-title" style="text-align:center;">AI智能推荐</div><p style="font-size:var(--font-xs);color:var(--text-secondary);text-align:center;">基于健康档案，AI推荐每日三餐</p></div>'+
      '<div class="card ai-mode-card stagger-in" id="aiHomeAnalyzeCard" style="cursor:pointer;"><div style="font-size:2rem;text-align:center;">📋</div><div class="card-title" style="text-align:center;">AI饮食分析</div><p style="font-size:var(--font-xs);color:var(--text-secondary);text-align:center;">分析今日饮食，给出改进建议</p></div>'+
    '</div>'+
    '<div class="grid-2">'+
      '<div class="card stagger-in" id="aiHomeDiaryCard" style="cursor:pointer;background:linear-gradient(135deg,#fef9c3,var(--bg-card));"><div style="font-size:2rem;text-align:center;">📖</div><div class="card-title" style="text-align:center;">AI饮食日记</div><p style="font-size:var(--font-xs);color:var(--text-secondary);text-align:center;">生成今日饮食日记</p></div>'+
      '<div class="card stagger-in" id="aiHomeLeftoverCard" style="cursor:pointer;background:linear-gradient(135deg,#e0f2e9,var(--bg-card));"><div style="font-size:2rem;text-align:center;">🍳</div><div class="card-title" style="text-align:center;">剩菜食谱</div><p style="font-size:var(--font-xs);color:var(--text-secondary);text-align:center;">根据剩余食材生成创意食谱</p></div>'+
    '</div>'+
    '<div class="card stagger-in"><div class="card-title">🎯 特殊场景</div><div class="scenario-scroll">'+SPECIAL_SCENARIOS.map(function(s){return'<button class="scenario-chip '+s.cls+' ai-home-scenario" data-id="'+s.id+'">'+s.icon+' '+escapeHtml(s.label)+'</button>'}).join('')+'</div></div>';
  grid2.parentNode.insertBefore(section,grid2);
  staggerCards();
  var ar=document.getElementById('aiHomeRecommendCard');if(ar)ar.onclick=function(){withSpinner(ar,'AI推荐中...',async function(){var r=await aiMealRecommendation();if(r)showAiMealResultModal(r)})};
  var aa=document.getElementById('aiHomeAnalyzeCard');if(aa)aa.onclick=function(){withSpinner(aa,'AI分析中...',async function(){var r=await aiDietaryAnalysis();if(r)showAiAnalysisResultModal(r)})};
  var ad=document.getElementById('aiHomeDiaryCard');if(ad)ad.onclick=function(){withSpinner(ad,'生成日记中...',async function(){showAIDietaryDiary()})};
  var lr=document.getElementById('aiHomeLeftoverCard');if(lr)lr.onclick=function(){showLeftoverRecipeModal()};
  document.querySelectorAll('.ai-home-scenario').forEach(function(el){
    el.onclick=function(){var sid=el.dataset.id;withSpinner(el,'分析中...',async function(){var r=await aiScenario(sid);if(r)showScenarioResultModal(sid,r)})};
  });
}

function renderAi(){
  var aiConfigured=aiConfig.enabled&&aiConfig.apiKey;
  var setupBanner=aiConfigured?'':'<div class="card stagger-in" style="background:linear-gradient(135deg,#fef3c7,var(--bg-card));border-left:4px solid var(--orange);margin-bottom:12px;"><div style="display:flex;align-items:center;gap:8px;"><span style="font-size:1.5rem;">⚠️</span><div style="flex:1;"><div style="font-weight:var(--font-weight-bold);font-size:var(--font-sm);">AI未配置</div><div style="font-size:var(--font-xs);color:var(--text-secondary);">请先配置API密钥才能使用AI功能</div></div><button class="btn btn-primary btn-sm" id="aiGoSetupBtn">前往配置</button></div></div>';
  document.getElementById('view-ai').innerHTML=`
    ${setupBanner}
    <div class="card stagger-in"><div class="card-title">🤖 AI智能</div><p style="color:var(--text-secondary);font-size:var(--font-sm);">所有AI智能功能集中在这里，点击任意卡片开始使用</p></div>
    <div class="grid-2">
      <div class="card ai-card stagger-in" id="aiRecommendCard" style="cursor:pointer;"><div style="font-size:2rem;text-align:center;">🤖</div><div class="card-title" style="text-align:center;">AI智能推荐</div><p style="font-size:var(--font-xs);color:var(--text-secondary);text-align:center;">基于你的健康档案，AI推荐每日三餐</p></div>
      <div class="card ai-card stagger-in" id="aiAnalyzeCard" style="cursor:pointer;"><div style="font-size:2rem;text-align:center;">📋</div><div class="card-title" style="text-align:center;">AI饮食分析</div><p style="font-size:var(--font-xs);color:var(--text-secondary);text-align:center;">分析今日饮食，给出评分和改进建议</p></div>
    </div>
    <div class="grid-2">
      <div class="card stagger-in" id="aiDiaryCard" style="cursor:pointer;background:linear-gradient(135deg,#fef9c3,var(--bg-card));"><div style="font-size:2rem;text-align:center;">📖</div><div class="card-title" style="text-align:center;">AI饮食日记</div><p style="font-size:var(--font-xs);color:var(--text-secondary);text-align:center;">生成今日饮食日记，像朋友聊天一样</p></div>
      <div class="card stagger-in" id="leftoverRecipeCard" style="cursor:pointer;background:linear-gradient(135deg,#e0f2e9,var(--bg-card));"><div style="font-size:2rem;text-align:center;">🍳</div><div class="card-title" style="text-align:center;">剩菜食谱</div><p style="font-size:var(--font-xs);color:var(--text-secondary);text-align:center;">根据冰箱剩余食材，生成创意食谱</p></div>
    </div>
    <div class="grid-2">
      <div class="card stagger-in" id="photoRecognitionCard" style="cursor:pointer;"><div style="font-size:2rem;text-align:center;">📷</div><div class="card-title" style="text-align:center;">拍照识别</div><p style="font-size:var(--font-xs);color:var(--text-secondary);text-align:center;">拍照识别食物，自动计算营养信息</p></div>
      <div class="card stagger-in" id="recipeBrowserCard" style="cursor:pointer;"><div style="font-size:2rem;text-align:center;">🏮</div><div class="card-title" style="text-align:center;">中国地方食谱</div><p style="font-size:var(--font-xs);color:var(--text-secondary);text-align:center;">浏览中国各地传统美食与做法</p></div>
    </div>
    <div class="card stagger-in" id="aiScenariosCard"><div class="card-title">🎯 特殊场景</div><p style="color:var(--text-secondary);font-size:var(--font-xs);margin-bottom:8px;">选择场景获取针对性的饮食建议</p><div class="scenario-scroll">${SPECIAL_SCENARIOS.map(s=>`<button class="scenario-chip ${s.cls}" id="ai-scenario-${s.id}">${s.icon} ${escapeHtml(s.label)}</button>`).join('')}</div></div>
  `;
  staggerCards();
  var gs=$('aiGoSetupBtn');if(gs)gs.onclick=function(){switchView('settings')};
  // Wire up card clicks
  var ar=$('aiRecommendCard');if(ar)ar.onclick=function(){withSpinner(ar,'AI推荐中...',async function(){var r=await aiMealRecommendation();if(r)showAiMealResultModal(r)})};
  var aa=$('aiAnalyzeCard');if(aa)aa.onclick=function(){withSpinner(aa,'AI分析中...',async function(){var r=await aiDietaryAnalysis();if(r)showAiAnalysisResultModal(r)})};
  var ad=$('aiDiaryCard');if(ad)ad.onclick=function(){withSpinner(ad,'生成日记中...',async function(){showAIDietaryDiary()})};
  var lr=$('leftoverRecipeCard');if(lr)lr.onclick=function(){showLeftoverRecipeModal()};
  var pr=$('photoRecognitionCard');if(pr)pr.onclick=function(){openPhotoRecognition()};
  var rb=$('recipeBrowserCard');if(rb)rb.onclick=function(){showRecipeBrowser()};
  // Scenario chips
  SPECIAL_SCENARIOS.forEach(function(s){
    var el=$('ai-scenario-'+s.id);if(el)el.onclick=function(){withSpinner(el,'分析中...',async function(){var r=await aiScenario(s.id);if(r)showScenarioResultModal(s,r)})};
  });
}
// Spinner helper — disable button, show spinner, run async action, restore button
function showSkeleton(container,type){
  if(!container)return;if(typeof container==='string')container=document.getElementById(container);
  if(!container)return;
  var html='';
  switch(type){
    case'card':html='<div class="skeleton skeleton-card"></div>';break;
    case'list':html='<div class="skeleton skeleton-card"></div>'.repeat(3);break;
    case'score':html='<div class="skeleton skeleton-title"></div><div class="skeleton skeleton-row"></div><div class="skeleton skeleton-row"></div><div class="skeleton skeleton-card"></div>';break;
    case'analysis':html='<div class="skeleton" style="width:120px;height:120px;border-radius:50%;margin:0 auto 16px;"></div><div class="skeleton skeleton-title"></div><div class="skeleton skeleton-row"></div><div class="skeleton skeleton-row"></div><div class="skeleton skeleton-card"></div><div class="skeleton skeleton-card"></div>';break;
    default:html='<div class="skeleton skeleton-card"></div>';
  }
  container.setAttribute('data-skeleton-orig',container.innerHTML);container.innerHTML=html;
}
function clearSkeleton(container){
  if(!container)return;if(typeof container==='string')container=document.getElementById(container);
  if(!container)return;var orig=container.getAttribute('data-skeleton-orig');
  if(orig!==null){container.innerHTML=orig;container.removeAttribute('data-skeleton-orig')}
}

async function withSpinner(btn,label,actionFn){
  btn.disabled=true;
  btn.style.pointerEvents='none';
  var orig=btn.innerHTML;
  btn.innerHTML='<div style="text-align:center;padding:8px;"><span class="ai-spinner"></span><p style="font-size:var(--font-xs);color:var(--text-secondary);margin-top:6px;">'+label+'</p></div>';
  try{var result=await actionFn();return result}
  catch(e){console.error('withSpinner error:',e);showToast('操作失败，请重试');return null}
  finally{btn.disabled=false;btn.style.pointerEvents='';btn.innerHTML=orig}
}

function bindHomeEvents(lunch,dinner){
  var ab=$('adoptBreakfast');if(ab)ab.onclick=function(){addMeal('早餐',generateBreakfast())};

  document.querySelectorAll('.add-water').forEach(function(b){
    b.onclick=function(){addWater(parseInt(b.dataset.ml))};
  });

  var qa=$('quickAddMealBtn');if(qa)qa.onclick=function(){window.showFoodSelectorModal('加餐')};
  var ga=$('goAiBtn');if(ga)ga.onclick=function(){switchView('ai')};
}

// ═══════════════════════════════════════════
//  SECTION 22: Render — Family Home
// ═══════════════════════════════════════════
function renderFamilyHome(){
  const plan=generateFamilyMealPlan();if(!plan){document.getElementById('view-home').innerHTML='<div class="card empty-state"><div class="empty-icon">👨‍👩‍👧‍👦</div><p>请先添加家庭成员</p></div>';return}
  const notesHtml=plan.memberNotes.map(n=>`<div style="display:flex;align-items:center;gap:6px;padding:6px 0;border-bottom:1px solid var(--border);font-size:var(--font-sm);"><span>${escapeHtml(n.avatar)}</span><span style="font-weight:600;">${escapeHtml(n.name)}</span><span class="tag tag-blue">${escapeHtml(n.notes)}</span></div>`).join('');
  document.getElementById('view-home').innerHTML=`<div class="card" style="text-align:center;background:linear-gradient(135deg,var(--family-light),var(--bg-card));"><h3>👨‍👩‍👧‍👦 全家健康总览</h3><span class="tag tag-blue">${escapeHtml(plan.tips)}</span><p style="margin-top:8px;font-size:var(--font-sm);color:var(--text-secondary);">${appData.family.members.length}位成员</p></div>
    <div class="card"><div class="card-title">👤 成员适配指引</div>${notesHtml}</div>
    <div class="card"><div class="card-title">🌅 全家早餐</div><p>${plan.breakfast.map(f=>`<span class="food-chip">${escapeHtml(f.name)}<span class="swap-chip" data-food="${escapeHtml(f.name)}">🔄</span></span>`).join(' ')}</p></div>
    <div class="card"><div class="card-title">☀️ 全家午餐</div><p>${plan.lunch.map(f=>`<span class="food-chip">${escapeHtml(f.name)}<span class="swap-chip" data-food="${escapeHtml(f.name)}">🔄</span></span>`).join(' ')}</p></div>
    <div class="card"><div class="card-title">🌙 全家晚餐</div><p>${plan.dinner.map(f=>`<span class="food-chip">${escapeHtml(f.name)}<span class="swap-chip" data-food="${escapeHtml(f.name)}">🔄</span></span>`).join(' ')}</p></div>
    <div class="grid-2"><button class="btn btn-family btn-sm" id="refreshFamilyPlan">🔄 刷新</button><button class="btn btn-outline btn-sm" id="recordFamilyBtn">📝 全员记录</button></div>
    <button class="btn btn-outline btn-sm btn-block" id="shoppingListBtn" style="margin-top:12px;">🛒 生成购物清单</button>`;
  document.getElementById('refreshFamilyPlan').onclick=()=>renderFamilyHome();
  document.getElementById('shoppingListBtn').onclick=()=>showEnhancedShoppingListModal(plan);
  document.getElementById('recordFamilyBtn').onclick=()=>{appData.family.members.forEach(member=>{const td=getTodayData(member.id);const existingTypes=new Set(td.meals.map(m=>m.type));if(plan.breakfast.length&&!existingTypes.has('早餐'))td.meals.push({type:'早餐',foods:plan.breakfast.map(f=>({...f})),time:new Date().toLocaleTimeString([],{hour:'2-digit',minute:'2-digit'}),familyRecorded:true});if(plan.lunch.length&&!existingTypes.has('午餐'))td.meals.push({type:'午餐',foods:plan.lunch.map(f=>({...f})),time:new Date().toLocaleTimeString([],{hour:'2-digit',minute:'2-digit'}),familyRecorded:true});if(plan.dinner.length&&!existingTypes.has('晚餐'))td.meals.push({type:'晚餐',foods:plan.dinner.map(f=>({...f})),time:new Date().toLocaleTimeString([],{hour:'2-digit',minute:'2-digit'}),familyRecorded:true})});saveData();renderAll();showToast('✅ 已为所有成员记录全家食谱')};
  document.querySelectorAll('.swap-chip').forEach(chip=>{chip.onclick=e=>{e.stopPropagation();const foodName=chip.dataset.food;showSwapModal(foodName,(swap)=>{renderFamilyHome();showToast(`✅ 已替换为 ${swap}`)})}});
  staggerCards();
}

// ═══════════════════════════════════════════
//  SECTION 23: Render — Meals
// ═══════════════════════════════════════════
function renderMeals(){
  const td=getTodayData(appData.family.currentMemberId);const m=getCurrentMember();
  // Assign unique IDs to any meals that lack them (migration from older data)
  td.meals.forEach((ml,i)=>{if(!ml.id)ml.id='meal_'+Date.now()+'_'+i+'_'+Math.random().toString(36).slice(2,6)});
  var mealOrder={'早餐':0,'午餐':1,'晚餐':2,'加餐':3};
  td.meals.sort(function(a,b){return (mealOrder[a.type]||4)-(mealOrder[b.type]||4)});
  let html='<div class="card"><div class="card-title">🍽️ 今日饮食</div>';
  if(td.meals.length===0){html+='<div class="empty-state"><div class="empty-icon">🍽️</div><p>暂无饮食记录</p><p style="font-size:var(--font-xs);">点击右下角 + 按钮开始记录</p></div>'}
  else{td.meals.forEach((ml,i)=>{const mealCal=ml.foods.reduce((a,f)=>{const p=f.portion||1;return a+f.cal*p},0);const mealProtein=ml.foods.reduce((a,f)=>{const p=f.portion||1;return a+f.protein*p},0);html+=`<div class="meal-card"><div style="display:flex;justify-content:space-between;align-items:center;"><strong>${escapeHtml(ml.type)}</strong><span style="font-size:var(--font-xs);color:var(--text-secondary);">${ml.time}${ml.familyRecorded?' · 全家':''}</span></div><div>${ml.foods.map((f,fi)=>{const p=f.portion||1;const label=p!==1?`${p}x `:'';return`<span class="food-chip deletable" data-meal-id="${escapeAttr(ml.id)}" data-food-idx="${fi}" title="点击删除">${label}${escapeHtml(f.name)}</span>`}).join('')}</div><div style="font-size:var(--font-xs);color:var(--text-secondary);margin-top:4px;">${Math.round(mealCal)}卡路里 | 蛋白${Math.round(mealProtein)}g</div><button class="btn btn-outline btn-sm del-meal" data-meal-id="${escapeAttr(ml.id)}" style="margin-top:6px;">🗑 删除</button></div>`})}
  html+='</div>';
  if(m){const waterPct=Math.min(100,Math.round((td.water||0)/(m.waterTarget||2000)*100));html+=`<div class="card"><div class="card-title">💧 饮水</div><div style="display:flex;justify-content:space-between;"><span class="water-value">${td.water||0}ml</span><span>${m.waterTarget||2000}ml</span></div><div class="progress-bar water-wave-wrap"><div class="water-wave-fill water-progress-fill" style="height:${waterPct}%;"></div></div><div class="water-row"><button class="water-btn add-water-meals" data-ml="100">+100ml</button><button class="water-btn add-water-meals" data-ml="200">+200ml</button><button class="water-btn add-water-meals" data-ml="500">+500ml</button></div></div>`}
  html+=`<div class="grid-2"><button class="btn btn-primary" id="addMealBtn">➕ 记录饮食</button><button class="btn btn-outline" id="clearMealsBtn" style="color:var(--rating-red);border-color:var(--rating-red);">🗑 清除今日</button></div>`;
  document.getElementById('view-meals').innerHTML=html;
  staggerCards();
  document.querySelectorAll('.del-meal').forEach(b=>b.onclick=()=>deleteMeal(b.dataset.mealId));
  document.getElementById('addMealBtn').onclick=()=>window.showFoodSelectorModal('加餐');
  document.getElementById('clearMealsBtn').onclick=clearTodayMeals;
  document.querySelectorAll('.add-water-meals').forEach(b=>{b.onclick=()=>{addWater(parseInt(b.dataset.ml))}});
  document.querySelectorAll('.food-chip.deletable').forEach(chip=>{chip.onclick=()=>{const mealId=chip.dataset.mealId,foodIdx=parseInt(chip.dataset.foodIdx);const td2=getTodayData(appData.family.currentMemberId);const mealIdx=td2.meals.findIndex(m=>m.id===mealId);if(mealIdx<0)return;const food=td2.meals[mealIdx].foods[foodIdx];if(!food)return;const foodName=food.name;const p=food.portion||1;const label=p!==1?p+'x ':'';showConfirm(`删除「${label}${foodName}」？`,()=>{const td3=getTodayData(appData.family.currentMemberId);const mi=td3.meals.findIndex(m=>m.id===mealId);if(mi<0)return;const deleted=td3.meals[mi].foods.splice(foodIdx,1)[0];if(td3.meals[mi].foods.length===0)td3.meals.splice(mi,1);pushUndo(()=>{const td4=getTodayData(appData.family.currentMemberId);const mi2=td4.meals.findIndex(m=>m.id===mealId);if(mi2>=0){td4.meals[mi2].foods.splice(foodIdx,0,deleted)}else{td4.meals.push({id:mealId,type:'加餐',foods:[deleted],time:new Date().toLocaleTimeString([],{hour:'2-digit',minute:'2-digit'})})}saveData();saveDailyScore();renderAll()},deleted,`已删除「${foodName}」`);saveData();saveDailyScore();renderAll()})}});
}

// ═══════════════════════════════════════════
//  SECTION 24: Render — Stats
// ═══════════════════════════════════════════
function destroyCharts(){
  if(chartInstance){chartInstance.destroy();chartInstance=null}
  if(miniChartInstance){miniChartInstance.destroy();miniChartInstance=null}
  if(weightChartInstance){weightChartInstance.destroy();weightChartInstance=null}
  // Clear any pending chart draw timeouts to prevent stale renders after view switch
  chartTimers.forEach(function(t){clearTimeout(t)});chartTimers=[];
}
function renderStats(){
  if(isFamilyMode()){renderFamilyStats();return}
  const m=getCurrentMember();if(!m){document.getElementById('view-stats').innerHTML='<div class="card empty-state"><div class="empty-icon">📊</div><p>请选择成员</p></div>';return}
  const n=getCurrentNutrients(),macros=calcMacros(m),td=getTodayData(m.id),score=computeScore(m),ri=getRatingInfo(score);
  document.getElementById('view-stats').innerHTML=`<div class="card" style="text-align:center;"><div class="score-display" style="color:${ri.color};">${score<0?'暂无数据':score}</div><div class="rating-badge ${ri.grade}">${ri.emoji} ${ri.label}</div></div>
    <div class="card"><div class="card-title">📊 营养素摄入</div>${nutrientBar('🔥 热量',n.cal,macros.cal,'卡路里','#ff9800')}${nutrientBar('🥩 蛋白质',n.protein,macros.protein,'g','#2196f3')}${nutrientBar('🧈 脂肪',n.fat,macros.fat,'g','#9c27b0')}${nutrientBar('🍚 碳水',n.carbs,macros.carbs,'g','#4caf50')}${nutrientBar('🌾 纤维',n.fiber,macros.fiber,'g','#8bc34a')}${nutrientBar('💧 饮水',td.water||0,m.waterTarget||2000,'ml','#42a5f5')}</div>
    <div class="card"><div class="card-title">📈 营养素分布</div><div style="position:relative;height:260px;"><canvas id="macroNutriChart"></canvas></div></div>
    <button class="btn btn-outline btn-block" id="goHistoryBtn" style="margin-top:12px;">📅 查看历史记录</button>`;
  chartTimers.push(setTimeout(renderNutrientChart,150));staggerCards();
}
function nutrientBar(label,value,target,unit,color){const pct=target>0?Math.min(100,Math.round(value/target*100)):0;return`<p style="display:flex;justify-content:space-between;font-size:var(--font-sm);margin-top:8px;"><span>${label}</span><span>${value}/${target}${unit}</span></p><div class="progress-bar"><div class="progress-fill" style="width:${pct}%;background:${color};"></div></div>`}
function renderFamilyStats(){
  const members=appData.family.members;let rows='';
  members.forEach(m=>{const macros=calcMacros(m),n=getNutrientsForMember(m.id);const pct=Math.min(100,Math.round(n.cal/Math.max(1,macros.cal)*100)),score=computeScoreForMember(m,n),ri=getRatingInfo(score);rows+=`<div style="padding:10px 0;border-bottom:1px solid var(--border);"><div style="display:flex;justify-content:space-between;align-items:center;"><span style="font-size:var(--font-md);">${escapeHtml(m.avatar||'👤')} ${escapeHtml(m.name)}</span><span class="rating-badge ${ri.grade}" style="font-size:var(--font-xs);">${ri.emoji} ${score<0?'--':score+'分'}</span></div><div style="display:flex;justify-content:space-between;font-size:var(--font-xs);color:var(--text-secondary);"><span>热量 ${n.cal}/${macros.cal}卡路里</span><span>蛋白 ${n.protein}g</span><span>饮水 ${getTodayData(m.id).water||0}ml</span></div><div class="progress-bar"><div class="progress-fill" style="width:${pct}%;background:${ri.color};"></div></div></div>`});
  document.getElementById('view-stats').innerHTML=`<div class="card"><div class="card-title">👨‍👩‍👧‍👦 全家营养总览</div>${rows}</div><div class="card"><div class="card-title">⚖️ 成员BMI</div><div style="position:relative;height:220px;"><canvas id="bmiComparisonChart"></canvas></div></div>`;chartTimers.push(setTimeout(renderBMIChart,150));staggerCards();
}
function renderNutrientChart(){
  const canvas=document.getElementById('macroNutriChart');if(!canvas)return;if(typeof Chart==='undefined')return;
  destroyCharts();const n=getCurrentNutrients();
  chartInstance=new Chart(canvas,{type:'doughnut',data:{labels:['蛋白质(g)','脂肪(g)','碳水(g)'],datasets:[{data:[n.protein,n.fat,n.carbs],backgroundColor:['#2196f3','#ff9800','#4caf50'],borderRadius:12,borderWidth:0}]},options:{cutout:'60%',responsive:true,maintainAspectRatio:false,plugins:{legend:{position:'bottom',labels:{padding:16,usePointStyle:true,pointStyleWidth:8}}}}});
}
function renderBMIChart(){
  const canvas=document.getElementById('bmiComparisonChart');if(!canvas||typeof Chart==='undefined')return;
  const members=appData.family.members;destroyCharts();
  chartInstance=new Chart(canvas,{type:'bar',data:{labels:members.map(m=>m.name),datasets:[{label:'BMI',data:members.map(m=>parseFloat(calcBMI(m))),backgroundColor:members.map(m=>{const bmi=parseFloat(calcBMI(m));return bmi>=18.5&&bmi<24?'#22c55e':bmi>=24&&bmi<28?'#f59e0b':'#ef4444'}),borderRadius:8,borderWidth:0}]},options:{responsive:true,maintainAspectRatio:false,plugins:{legend:{display:false}},scales:{y:{beginAtZero:false,min:15,max:35,ticks:{callback:v=>v.toFixed(1)}}}}});
}

// ═══════════════════════════════════════════
//  SECTION 25: Render — History + Weekly PDF
// ═══════════════════════════════════════════
function renderHistory(){
  if(isFamilyMode()){document.getElementById('view-history').innerHTML='<div class="card empty-state"><div class="empty-icon">📅</div><p>切换至具体成员查看历史</p></div>';return}
  const m=getCurrentMember();if(!m){document.getElementById('view-history').innerHTML='';return}
  saveDailyScore();const his=appData.historyByMember[m.id]||{};
  // Filter out invalid entries (negative, NaN, non-numeric) to prevent display crashes
  const rawEntries=Object.entries(his).filter(([,v])=>typeof v==='number'&&!isNaN(v)&&isFinite(v)&&v>=0&&v<=100);
  // Clean corrupted data automatically
  if(rawEntries.length!==Object.keys(his).length){
    appData.historyByMember[m.id]={};
    rawEntries.forEach(([d,v])=>{appData.historyByMember[m.id][d]=v});
    saveData();
  }
  const entries=rawEntries.sort((a,b)=>b[0].localeCompare(a[0])).slice(0,14);
  const weekEntries=entries.slice(0,7);const weekAvg=weekEntries.length?Math.round(weekEntries.reduce((a,[,v])=>a+v,0)/weekEntries.length):0;const weekRi=getRatingInfo(weekAvg);const bestDay=weekEntries.length?weekEntries.reduce((a,b)=>a[1]>b[1]?a:b):null;const worstDay=weekEntries.length?weekEntries.reduce((a,b)=>a[1]<b[1]?a:b):null;
  let html=`<div class="card" style="text-align:center;background:linear-gradient(135deg,${weekRi.bg},var(--bg-card));"><div class="card-title">📊 本周报告</div><div style="font-size:var(--font-2xl);font-weight:800;color:${weekRi.color};">${weekAvg||'--'}</div><div class="rating-badge ${weekRi.grade}">${weekRi.emoji} 周均${weekRi.label}</div>${bestDay?`<p style="font-size:var(--font-xs);color:var(--text-secondary);margin-top:4px;">🏆 最佳: ${bestDay[0]} (${bestDay[1]}分) ${worstDay?`| ⚠️ 关注: ${worstDay[0]} (${worstDay[1]}分)`:''}</p>`:''}</div>`;
  if(weekEntries.length>1){html+=`<div class="card"><div class="card-title">📈 7日趋势</div><div class="mini-chart-wrap"><canvas id="weeklyTrendChart"></canvas></div></div>`}
  html+='<div class="card"><div class="card-title">📅 历史评分</div>';
  if(entries.length){entries.forEach(([d,v])=>{const ri2=getRatingInfo(v);const barW=Math.max(4,isFinite(v)?v:0);html+=`<div style="display:flex;align-items:center;gap:10px;padding:6px 0;"><span style="font-size:var(--font-sm);width:80px;color:var(--text-secondary);">${d.slice(5)}</span><div style="flex:1;background:var(--progress-bg);border-radius:10px;height:18px;overflow:hidden;"><div style="width:${barW}%;height:100%;background:${ri2.color};border-radius:10px;transition:width 0.6s;"></div></div><span style="font-weight:700;font-size:var(--font-md);color:${ri2.color};width:36px;text-align:right;">${v}</span></div>`})}else{html+='<div class="empty-state"><div class="empty-icon">📝</div><p>记录饮食后会自动生成评分</p></div>'}
  html+='</div><button class="btn btn-outline btn-sm btn-block" id="exportReportBtn" style="margin-top:12px;">📋 导出周报PDF</button>';
  document.getElementById('view-history').innerHTML=html;
  if(weekEntries.length>1){chartTimers.push(setTimeout(()=>{try{const canvas=document.getElementById('weeklyTrendChart');if(!canvas||typeof Chart==='undefined')return;if(miniChartInstance){try{miniChartInstance.destroy()}catch(e){}miniChartInstance=null}const data=weekEntries.reverse();const chartData=data.map(([,v])=>isFinite(v)?v:0);const chartLabels=data.map(([d])=>d.slice(5));const pointColors=data.map(([,v])=>{try{return getRatingInfo(isFinite(v)?v:0).color}catch(e){return '#22c55e'}});if(chartData.length===0)return;miniChartInstance=new Chart(canvas,{type:'line',data:{labels:chartLabels,datasets:[{data:chartData,borderColor:'#22c55e',backgroundColor:'rgba(34,197,94,0.1)',fill:true,tension:0.4,pointRadius:5,pointBackgroundColor:pointColors}]},options:{responsive:true,maintainAspectRatio:false,plugins:{legend:{display:false}},scales:{y:{min:0,max:100}}}})}catch(e){console.error('Weekly trend chart error:',e)}},150))}
  var exportBtn=document.getElementById('exportReportBtn');if(exportBtn)exportBtn.onclick=()=>exportWeeklyReport(m,weekEntries,weekAvg,weekRi);
  staggerCards();
}

function exportWeeklyReport(m,weekEntries,weekAvg,weekRi){
  const macros=calcMacros(m);const today=new Date();const weekAgo=new Date(Date.now()-6*86400000);
  const dateRange=`${weekAgo.toLocaleDateString('zh-CN')} — ${today.toLocaleDateString('zh-CN')}`;
  const reportCSS=`body{font-family:'Segoe UI','PingFang SC',sans-serif;color:#1e2f3e;max-width:800px;margin:0 auto;padding:40px}.report-cover{text-align:center;padding:60px 0;border-bottom:3px solid #2b8a5c;margin-bottom:40px}.report-cover h2{font-size:28px;color:#2b8a5c;margin-bottom:8px}.date-range{font-size:16px;color:#5e7a93}.report-section{margin-bottom:32px}.report-section h3{font-size:20px;border-left:4px solid #2b8a5c;padding-left:12px;margin-bottom:16px}.report-metrics{display:flex;gap:24px;flex-wrap:wrap}.report-metric{flex:1;min-width:140px;text-align:center;padding:20px;background:#f4f9fe;border-radius:16px}.metric-value{font-size:32px;font-weight:800;color:#2b8a5c}.metric-label{font-size:14px;color:#5e7a93;margin-top:4px}.report-footer{text-align:center;padding:30px 0;color:#8e9eae;font-size:12px;border-top:1px solid #edf2f7;margin-top:40px}`;
  const w=window.open('','_blank');
  w.document.write(`<!DOCTYPE html><html lang="zh-CN"><head><meta charset="UTF-8"><title>NutriGuard 健康周报</title><style>${reportCSS}</style></head><body>
    <div class="report-cover"><h2>🥗 NutriGuard 健康周报</h2><p style="font-size:18px;color:#1e2f3e;margin:8px 0;">${escapeHtml(m.avatar||'👤')} ${escapeHtml(m.name)}</p><p class="date-range">${dateRange}</p></div>
    <div class="report-section"><h3>📊 综合评分</h3><div class="report-metrics"><div class="report-metric"><div class="metric-value">${weekAvg}</div><div class="metric-label">周均评分</div></div><div class="report-metric"><div class="metric-value">${calcBMI(m)}</div><div class="metric-label">当前BMI</div></div><div class="report-metric"><div class="metric-value">${macros.cal}</div><div class="metric-label">日需热量(卡路里)</div></div></div></div>
    <div class="report-section"><h3>🎯 营养建议</h3><p>${getAgeGroupAdvice(m)}</p></div>
    <div class="report-footer"><p>NutriGuard — 全家膳食AI管家</p><p>报告由AI生成 · 仅供参考 · 不构成医疗建议</p></div>
    </body></html>`);
  w.document.close();setTimeout(()=>w.print(),500);
}

// ═══════════════════════════════════════════
//  SECTION 26: Render — Plan (Calendar)
// ═══════════════════════════════════════════
let calendarOffset=0; // months from current date, for calendar navigation

function buildCalendarHTML(m,offset){
  const base=new Date();base.setMonth(base.getMonth()+offset);
  const year=base.getFullYear(),month=base.getMonth();
  const firstDay=new Date(year,month,1).getDay();
  const daysInMonth=new Date(year,month+1,0).getDate();
  const dayHeaders=['日','一','二','三','四','五','六'];
  const today=todayStr();
  let cells='';
  for(let i=0;i<firstDay;i++)cells+='<div class="calendar-cell other-month"></div>';
  for(let d=1;d<=daysInMonth;d++){
    const dateStr=`${year}-${String(month+1).padStart(2,'0')}-${String(d).padStart(2,'0')}`;
    const isToday=dateStr===today;
    const hasPlan=getPlansForMember(m.id,dateStr).length>0;
    const hasRecord=!!(appData.historyByMember[m.id]||{})[dateStr];
    cells+=`<div class="calendar-cell${isToday?' today':''}${hasPlan?' has-plan':''}${hasRecord?' has-record':''}" data-date="${dateStr}">${d}</div>`;
  }
  return{year,month,cells,dayHeaders};
}

function renderPlan(offset){
  if(offset!==undefined)calendarOffset=offset;
  if(isFamilyMode()){document.getElementById('view-plan').innerHTML='<div class="card empty-state"><div class="empty-icon">📆</div><p>切换至具体成员规划膳食</p></div>';return}
  const m=getCurrentMember();if(!m){document.getElementById('view-plan').innerHTML='';return}
  const cal=buildCalendarHTML(m,calendarOffset);
  const today=todayStr();
  const upcoming=getUpcomingPlans(m.id,7);
  const upcomingHtml=upcoming.length?upcoming.map(p=>`<div class="plan-day-card${p.date===today?' today':''}" data-date="${p.date}"><div class="plan-day-header"><span class="plan-day-label">${p.date===today?'📌 今天':p.date.slice(5)}</span><span class="plan-day-date">${p.plans.length}个计划</span></div><div class="plan-meal-chips">${p.plans.map(f=>`<span class="food-chip">${escapeHtml(f.name)}</span>`).join('')}</div></div>`).join(''):'<div class="plan-empty">暂无近期膳食计划，点击日历日期规划</div>';
  document.getElementById('view-plan').innerHTML=`<div class="card"><div class="calendar-month-nav"><button id="calPrev">◀</button><span style="font-weight:700;font-size:var(--font-lg);">${cal.year}年${cal.month+1}月</span><button id="calNext">▶</button></div><div class="calendar-grid">${cal.dayHeaders.map(h=>`<div class="calendar-day-header">${h}</div>`).join('')}${cal.cells}</div></div><div class="card"><div class="card-title">📋 近期计划</div>${upcomingHtml}</div>`;
  document.getElementById('calPrev').onclick=()=>renderPlan(calendarOffset-1);
  document.getElementById('calNext').onclick=()=>renderPlan(calendarOffset+1);
  document.querySelectorAll('.calendar-cell:not(.other-month)').forEach(cell=>{cell.onclick=()=>{const date=cell.dataset.date;showPlanDayModal(m,date)}});
  document.querySelectorAll('.plan-day-card').forEach(card=>{card.onclick=()=>{showPlanDayModal(m,card.dataset.date)}});
  staggerCards();
}

function showPlanDayModal(m,date){
  const existing=getPlansForMember(m.id,date);const allFoods=getAllFoods();
  var foodsHtml=allFoods.map(function(f){return'<button class="food-glass-btn'+(existing.some(function(e){return e.name===f.name})?' selected':'')+'" data-name="'+escapeHtml(f.name)+'" data-cal="'+f.cal+'" data-protein="'+f.protein+'" data-fat="'+f.fat+'" data-carbs="'+f.carbs+'" data-fiber="'+f.fiber+'">'+escapeHtml(f.name)+'<span class="cal-badge">'+f.cal+'卡路里</span></button>'}).join('');
  const selected=[...existing];
  const html=`<h3>📆 ${date} · ${escapeHtml(m.name)}</h3><div class="apple-input-group"><span class="input-icon">🔍</span><input id="planFoodSearch" placeholder="搜索食物..." autocomplete="off"></div><div class="food-select-grid" style="max-height:200px;">${foodsHtml}</div><div id="planNoResults" style="display:none;text-align:center;padding:12px;color:var(--text-muted);font-size:var(--font-sm);">🔍 未找到匹配食物</div><div id="planPreview" style="margin:10px 0;background:var(--bg-input);border-radius:16px;padding:10px;font-size:var(--font-sm);min-height:32px;">${selected.length?selected.map(s=>escapeHtml(s.name)).join(', '):'点击食物添加计划'}</div><div style="display:flex;gap:8px;"><button id="savePlanBtn" class="btn btn-primary btn-block">💾 保存计划</button>${date===todayStr()?`<button id="execPlanNowBtn" class="btn btn-outline btn-sm">▶️ 执行</button>`:''}</div>`;
  const modal=showModal(html);
  document.getElementById('planFoodSearch').addEventListener('input',function(){const q=this.value.toLowerCase();var visible=0;document.querySelectorAll('.food-select-grid .food-glass-btn').forEach(b=>{var match=b.dataset.name.toLowerCase().includes(q);b.style.display=match?'':'none';if(match)visible++});var nr=document.getElementById('planNoResults');if(nr)nr.style.display=q&&visible===0?'block':'none'});
  document.querySelectorAll('.food-glass-btn').forEach(btn=>{btn.onclick=()=>{const name=btn.dataset.name;const food=allFoods.find(f=>f.name===name);if(!food)return;const idx=selected.findIndex(s=>s.name===name);if(idx>=0){selected.splice(idx,1);btn.classList.remove('selected')}else{selected.push({...food});btn.classList.add('selected')}document.getElementById('planPreview').textContent=selected.length?selected.map(s=>s.name).join(', '):'点击食物添加计划'}});
  document.getElementById('savePlanBtn').onclick=()=>{setPlansForMember(m.id,date,selected);modal.remove();renderPlan();showToast(`✅ 已保存 ${date} 膳食计划`)};
  const execBtn=document.getElementById('execPlanNowBtn');if(execBtn)execBtn.onclick=()=>{if(selected.length){addMeal('加餐',selected.map(f=>({...f,portion:1})));modal.remove();showToast('✅ 计划已执行')}};
}

// ═══════════════════════════════════════════
//  SECTION 27: Render — Settings (with AI presets)
// ═══════════════════════════════════════════
function renderSettings(){
  const aiStatus=aiConfig.enabled&&aiConfig.apiKey?'<span class="tag tag-green">已配置</span>':'<span class="tag tag-orange">未配置</span>';
  const themeLabels={light:'☀️ 浅色',dark:'🌙 暗黑',auto:'🔄 自动'};const a11yLabels={standard:'标准',large:'🔍 大号',elderly:'🔍 适老化'};
  const membersHtml=appData.family.members.map(m=>`<div style="display:flex;align-items:center;justify-content:space-between;padding:12px 0;border-bottom:1px solid var(--border);"><span style="font-size:var(--font-md);">${escapeHtml(m.avatar||'👤')} ${escapeHtml(m.name)} · ${m.age}岁 · ${escapeHtml(m.healthGoal)}${m.dietaryRestrictions?.length?` <span class="tag tag-purple">${m.dietaryRestrictions.length}项禁忌</span>`:''}</span><div style="display:flex;gap:6px;"><button class="btn btn-outline btn-sm edit-member-btn" data-id="${m.id}">编辑</button>${appData.family.members.length>1?`<button class="btn btn-danger btn-sm delete-member-btn" data-id="${m.id}">删除</button>`:''}</div></div>`).join('');
  // Find current active preset
  var activePreset=AI_PRESETS.find(function(p){return p.endpoint===aiConfig.endpoint&&p.model===aiConfig.model&&p.name!=='Custom'});
  var currentModelLabel=activePreset?activePreset.icon+' '+activePreset.name:aiConfig.model||'未选择';
  var presetHtml=AI_PRESETS.map(function(p){var isActive=activePreset&&activePreset.name===p.name;return'<button class="preset-card'+(isActive?' active':'')+'" data-preset="'+p.name+'"><span class="preset-icon">'+p.icon+'</span><span class="preset-name">'+p.name+'</span><span class="preset-hint">'+p.hint+'</span>'+(isActive?'<span class="preset-check">✅</span>':'')+'</button>'}).join('');
  var aiFeatureToggles='<div class="ai-feature-row"><span>🔍 智能食物分析</span><div class="toggle-switch'+(appSettings.aiFeatures&&appSettings.aiFeatures.autoAnalyze!==false?' active':'')+'" id="aiAutoAnalyzeToggle"></div></div><div class="ai-feature-row"><span>🔄 健康替换建议</span><div class="toggle-switch'+(appSettings.aiFeatures&&appSettings.aiFeatures.smartSwap!==false?' active':'')+'" id="aiSmartSwapToggle"></div></div><div class="ai-feature-row"><span>📋 AI膳食计划</span><div class="toggle-switch'+(appSettings.aiFeatures&&appSettings.aiFeatures.mealPlan?' active':'')+'" id="aiMealPlanToggle"></div></div><div class="ai-feature-row"><span>📸 拍照自动识别</span><div class="toggle-switch'+(appSettings.aiFeatures&&appSettings.aiFeatures.photoAuto?' active':'')+'" id="aiPhotoAutoToggle"></div></div>';
  document.getElementById('view-settings').innerHTML=`<div class="card"><div class="card-title">👨‍👩‍👧 家庭成员</div>${membersHtml}<button class="btn btn-primary btn-sm" id="addMemberBtn" style="margin-top:12px;">+ 添加成员</button></div>
    <div class="card"><div class="card-title">🎨 外观设置</div><div class="reminder-row"><span>🌓 主题模式</span><button class="btn btn-outline btn-sm" id="themeToggleBtn">${themeLabels[appSettings.theme]}</button></div><div class="reminder-row"><span>🔍 字体大小</span><button class="btn btn-outline btn-sm" id="a11yToggleBtn">${a11yLabels[appSettings.a11y]}</button></div><div class="reminder-row"><span>⚖️ 体重追踪</span><button class="btn btn-outline btn-sm" id="weightLogBtn">查看记录</button></div><div class="reminder-row"><span>🤖 AI智能模式</span><div class="toggle-switch" id="aiModeToggle"></div></div><div class="reminder-row"><span>📖 新手引导</span><button class="btn btn-outline btn-sm" id="replayTourBtn">重新查看</button></div></div>
    <div class="card"><div class="card-title">🤖 AI 模型切换 ${aiStatus}</div><div class="ai-current-model"><span>当前模型: ${currentModelLabel}</span></div><div class="apple-section-title">💡 一键切换模型</div><div class="preset-grid" id="presetGrid">${presetHtml}</div><div class="apple-section-title">🔧 自定义API设置（支持 OpenAI 兼容接口）</div><div class="apple-input-group"><span class="input-icon">🔗</span><input id="aiEndpoint" value="${escapeHtml(aiConfig.endpoint)}" placeholder="API端点"></div><div class="apple-input-group"><span class="input-icon">🔑</span><input id="aiApiKey" type="password" value="${escapeHtml(aiConfig.apiKey)}" placeholder="API Key"></div><div class="apple-input-group"><span class="input-icon">🧠</span><input id="aiModel" value="${escapeHtml(aiConfig.model)}" placeholder="模型名称"></div><div style="display:flex;gap:8px;"><button class="btn btn-ai btn-sm" id="saveAiConfigBtn">💾 保存配置</button><button class="btn btn-outline btn-sm" id="testAiBtn">🔍 测试连接</button></div><p style="font-size:var(--font-xs);color:var(--text-secondary);margin-top:8px;">支持 OpenAI、DeepSeek、Gemini、Claude等兼容API。<br>API Key 仅保存在本地浏览器。</p></div>
    <div class="card"><div class="card-title">⚙️ AI 功能开关</div>${aiFeatureToggles}</div>
    <div class="card"><div class="card-title">🔔 智能提醒</div><div class="reminder-row"><span>🍽️ 饭点提醒</span><div class="toggle-switch${appSettings.reminders.meals?' active':''}" id="mealsReminderToggle"></div></div><div class="reminder-row"><span>💧 饮水提醒</span><div class="toggle-switch${appSettings.reminders.water?' active':''}" id="waterReminderToggle"></div></div></div>
    <div class="card"><div class="card-title">📦 数据管理</div><div class="grid-2"><button class="btn btn-outline btn-sm" id="exportBtn">📤 导出数据</button><button class="btn btn-outline btn-sm" id="importBtn">📥 导入数据</button></div><button class="btn btn-danger btn-sm btn-block" id="resetBtn" style="margin-top:12px;">🔄 重置所有数据</button></div>`;
  var aiTgl=document.getElementById('aiModeToggle');if(aiTgl)aiTgl.classList.toggle('active',appSettings.aiMode);
  // AI feature toggle init
  var aat=document.getElementById('aiAutoAnalyzeToggle');if(aat)aat.classList.toggle('active',appSettings.aiFeatures&&appSettings.aiFeatures.autoAnalyze!==false);
  var ast=document.getElementById('aiSmartSwapToggle');if(ast)ast.classList.toggle('active',appSettings.aiFeatures&&appSettings.aiFeatures.smartSwap!==false);
  var amt=document.getElementById('aiMealPlanToggle');if(amt)amt.classList.toggle('active',!!(appSettings.aiFeatures&&appSettings.aiFeatures.mealPlan));
  var apt=document.getElementById('aiPhotoAutoToggle');if(apt)apt.classList.toggle('active',!!(appSettings.aiFeatures&&appSettings.aiFeatures.photoAuto));
  bindSettingsEvents();
  staggerCards();
}
function bindSettingsEvents(){
  document.getElementById('themeToggleBtn').onclick=function(){const t=toggleTheme();const labels={light:'☀️ 浅色',dark:'🌙 暗黑',auto:'🔄 自动'};this.textContent=labels[t]};
  document.getElementById('a11yToggleBtn').onclick=function(){const a=cycleA11y();const labels={standard:'标准',large:'🔍 大号',elderly:'🔍 适老化'};this.textContent=labels[a]};
  document.getElementById('weightLogBtn').onclick=showWeightModal;
  var aiModeToggle=$('aiModeToggle');if(aiModeToggle){aiModeToggle.onclick=function(){appSettings.aiMode=!appSettings.aiMode;this.classList.toggle('active',appSettings.aiMode);saveSettings();if(currentView==='home')renderAll();showToast(appSettings.aiMode?'🤖 AI智能模式已开启':'AI智能模式已关闭')}};
  var rt=$('replayTourBtn');if(rt)rt.onclick=function(){localStorage.removeItem('ng_tour_v2');localStorage.removeItem('ng_tour_v3');localStorage.removeItem(ONBOARDING_KEY);onboardingComplete=false;switchView('home');setTimeout(function(){showOnboarding()},400);showToast('📖 即将重新开始引导')};
  document.getElementById('mealsReminderToggle').onclick=function(){appSettings.reminders.meals=!appSettings.reminders.meals;this.classList.toggle('active',appSettings.reminders.meals);saveSettings();if(appSettings.reminders.meals)requestReminderPermission();showToast(appSettings.reminders.meals?'✅ 饭点提醒已开启':'饭点提醒已关闭')};
  document.getElementById('waterReminderToggle').onclick=function(){appSettings.reminders.water=!appSettings.reminders.water;this.classList.toggle('active',appSettings.reminders.water);saveSettings();if(appSettings.reminders.water)requestReminderPermission();showToast(appSettings.reminders.water?'✅ 饮水提醒已开启':'饮水提醒已关闭')};
  // AI presets - one-click switching: fills endpoint+model AND saves if API key is already set
  document.querySelectorAll('.preset-card').forEach(function(card){card.onclick=function(){var preset=AI_PRESETS.find(function(p){return p.name===card.dataset.preset});if(!preset)return;if(preset.name==='Custom'){showToast('⚙️ 请手动输入自定义API信息');return}var epEl=document.getElementById('aiEndpoint');var mdEl=document.getElementById('aiModel');if(epEl)epEl.value=preset.endpoint;if(mdEl)mdEl.value=preset.model;aiConfig.endpoint=preset.endpoint;aiConfig.model=preset.model;if(aiConfig.apiKey){aiConfig.enabled=true;saveAiConfig();updateHeaderAiLabel();showToast('✅ 已切换至 '+preset.name+' 模型并自动保存');renderSettings()}else{showToast('✅ 已填入 '+preset.name+' 预设，请输入API Key后保存')}}});
  document.getElementById('saveAiConfigBtn').onclick=function(){aiConfig.endpoint=document.getElementById('aiEndpoint').value.trim();aiConfig.apiKey=document.getElementById('aiApiKey').value.trim();aiConfig.model=document.getElementById('aiModel').value.trim();aiConfig.enabled=!!aiConfig.apiKey;saveAiConfig();updateHeaderAiLabel();showToast('✅ AI配置已保存');renderSettings()};
  document.getElementById('testAiBtn').onclick=async function(){this.disabled=true;this.textContent='测试中...';var tmp={endpoint:document.getElementById('aiEndpoint').value.trim(),apiKey:document.getElementById('aiApiKey').value.trim(),model:document.getElementById('aiModel').value.trim()};if(!tmp.apiKey){showToast('请先输入API Key');this.disabled=false;this.textContent='🔍 测试连接';return}try{var resp=await fetch(tmp.endpoint,{method:'POST',headers:{'Content-Type':'application/json','Authorization':'Bearer '+tmp.apiKey},body:JSON.stringify({model:tmp.model,messages:[{role:'user',content:'回复OK'}],max_tokens:10})});if(resp.ok)showToast('✅ AI连接成功！');else{var err=await resp.json().catch(function(){return{}});showToast('❌ '+(err.error&&err.error.message||'错误 '+resp.status))}}catch(e){showToast('❌ 连接失败: '+e.message)}this.disabled=false;this.textContent='🔍 测试连接'};
  // AI feature toggles
  var aat=$('aiAutoAnalyzeToggle');if(aat){aat.onclick=function(){appSettings.aiFeatures=appSettings.aiFeatures||{autoAnalyze:true,smartSwap:true,mealPlan:false,photoAuto:false};appSettings.aiFeatures.autoAnalyze=!appSettings.aiFeatures.autoAnalyze;this.classList.toggle('active',appSettings.aiFeatures.autoAnalyze);saveSettings();showToast(appSettings.aiFeatures.autoAnalyze?'✅ 智能食物分析已开启':'智能食物分析已关闭')}};
  var ast=$('aiSmartSwapToggle');if(ast){ast.onclick=function(){appSettings.aiFeatures=appSettings.aiFeatures||{autoAnalyze:true,smartSwap:true,mealPlan:false,photoAuto:false};appSettings.aiFeatures.smartSwap=!appSettings.aiFeatures.smartSwap;this.classList.toggle('active',appSettings.aiFeatures.smartSwap);saveSettings();showToast(appSettings.aiFeatures.smartSwap?'✅ 健康替换建议已开启':'健康替换建议已关闭')}};
  var amt=$('aiMealPlanToggle');if(amt){amt.onclick=function(){appSettings.aiFeatures=appSettings.aiFeatures||{autoAnalyze:true,smartSwap:true,mealPlan:false,photoAuto:false};appSettings.aiFeatures.mealPlan=!appSettings.aiFeatures.mealPlan;this.classList.toggle('active',appSettings.aiFeatures.mealPlan);saveSettings();showToast(appSettings.aiFeatures.mealPlan?'✅ AI膳食计划已开启':'AI膳食计划已关闭')}};
  var apt=$('aiPhotoAutoToggle');if(apt){apt.onclick=function(){appSettings.aiFeatures=appSettings.aiFeatures||{autoAnalyze:true,smartSwap:true,mealPlan:false,photoAuto:false};appSettings.aiFeatures.photoAuto=!appSettings.aiFeatures.photoAuto;this.classList.toggle('active',appSettings.aiFeatures.photoAuto);saveSettings();showToast(appSettings.aiFeatures.photoAuto?'✅ 拍照自动识别已开启':'拍照自动识别已关闭')}};
  document.querySelectorAll('.edit-member-btn').forEach(function(b){b.onclick=function(){var member=appData.family.members.find(function(m){return m.id===b.dataset.id});if(member)showEditMemberModal(member)}});
  document.querySelectorAll('.delete-member-btn').forEach(function(b){b.onclick=function(){deleteMemberById(b.dataset.id)}});
  document.getElementById('addMemberBtn').onclick=function(){showEditMemberModal({id:'m'+Date.now(),name:'新成员',age:35,gender:'female',weight:60,height:162,healthGoal:'保持健康',healthTags:[],chronicConditions:['无'],waterTarget:1800,avatar:'👩',targetWeight:60,dietaryRestrictions:[]},true)};
  document.getElementById('exportBtn').onclick=function(){var data=JSON.stringify({appData:appData,customFoods:customFoods,aiConfig:aiConfig,appSettings:appSettings},null,2);var blob=new Blob([data],{type:'application/json'});var url=URL.createObjectURL(blob);var a=document.createElement('a');a.href=url;a.download='nutriguard-backup-'+todayStr()+'.json';a.click();URL.revokeObjectURL(url);showToast('📤 数据已导出')};
  document.getElementById('importBtn').onclick=function(){var input=document.createElement('input');input.type='file';input.accept='.json';input.onchange=function(e){var file=e.target.files[0];if(!file)return;var reader=new FileReader();reader.onload=function(ev){try{var data=JSON.parse(ev.target.result);if(data.appData){appData=data.appData;saveData()}if(data.customFoods){customFoods=data.customFoods;saveCustomFoods()}if(data.aiConfig){aiConfig={...aiConfig,...data.aiConfig};saveAiConfig()}if(data.appSettings){appSettings={...appSettings,...data.appSettings};saveSettings();applyTheme()}if(confirm('数据导入成功！是否刷新页面？'))location.reload();else{renderMemberBar();renderAll();updateHeaderMode()}}catch(err){showToast('❌ 文件格式错误')}};reader.readAsText(file)};input.click()};
  document.getElementById('resetBtn').onclick=function(){showConfirm('确定要重置所有数据吗？此操作不可恢复！',function(){showConfirm('再次确认：所有数据将被清除！',function(){localStorage.clear();location.reload()})})};
}
function showEditMemberModal(member,isNew=false){
  const dietaryHtml=DIETARY_OPTIONS.map(o=>`<button class="diet-chip${(member.dietaryRestrictions||[]).includes(o.id)?' selected':''}" data-id="${o.id}">${o.icon} ${o.label}</button>`).join('');
  const html=`<h3 style="margin-bottom:16px;">✏️ ${isNew?'添加':'编辑'}家庭成员</h3><div class="apple-section-title">基本信息</div><div class="apple-input-group"><span class="input-icon">👤</span><input id="editName" value="${escapeHtml(member.name)}" placeholder="称呼"></div><div class="apple-input-group"><span class="input-icon">🎂</span><input id="editAge" type="number" value="${member.age}" placeholder="年龄" min="1" max="120"><span class="unit">岁</span></div><div class="apple-input-group"><span class="input-icon">⚥</span><select id="editGender"><option value="male" ${member.gender==='male'?'selected':''}>男</option><option value="female" ${member.gender==='female'?'selected':''}>女</option></select></div><div class="apple-section-title">身体数据</div><div class="apple-input-group"><span class="input-icon">⚖️</span><input id="editWeight" type="number" step="0.1" value="${member.weight}" placeholder="体重" min="20" max="300"><span class="unit">kg</span></div><div class="apple-input-group"><span class="input-icon">📏</span><input id="editHeight" type="number" step="0.1" value="${member.height}" placeholder="身高" min="80" max="250"><span class="unit">cm</span></div><div class="apple-input-group"><span class="input-icon">🎯</span><input id="editTargetWeight" type="number" step="0.1" value="${member.targetWeight||member.weight}" placeholder="目标体重"><span class="unit">kg</span></div><div class="apple-section-title">健康目标</div><div class="apple-input-group"><span class="input-icon">🎯</span><select id="editGoal">${['保持健康','减肥','增肌','控糖','控压'].map(g=>`<option ${member.healthGoal===g?'selected':''}>${g}</option>`).join('')}</select></div><div class="apple-section-title">既往病史（可多选）</div><div class="chronic-checks" id="chronicChecks">${['无','高血压','糖尿病','高血脂','痛风','脂肪肝'].map(function(c){var checked=((member.chronicConditions||[]).indexOf(c)>=0||(c==='无'&&(!member.chronicConditions||member.chronicConditions.length===0||member.chronicConditions[0]==='无')))?'checked':'';return'<label class="chronic-check-label"><input type="checkbox" value="'+c+'" '+checked+' data-chronic="'+c+'"><span>'+c+'</span></label>'}).join('')}</div><div class="apple-section-title">中医体质</div><div class="apple-input-group"><span class="input-icon">🏯</span><select id="editTCM">${['未设置','平和质','气虚质','阳虚质','阴虚质','痰湿质','湿热质','血瘀质','气郁质','特禀质'].map(function(t){var k={平和质:'neutral',气虚质:'qi_deficient',阳虚质:'yang_deficient',阴虚质:'yin_deficient',痰湿质:'phlegm_damp',湿热质:'damp_heat',血瘀质:'blood_stasis',气郁质:'qi_stagnation',特禀质:'allergic',未设置:''}[t];return'<option value="'+k+'" '+(member.tcmConstitution===k?'selected':'')+'>'+t+'</option>'}).join('')}</select></div><div class="apple-section-title">用药管理</div><div id="medicationList">${(member.medications||[]).map(function(drug){return'<div class="medication-row"><span>💊</span><span style="flex:1;font-size:var(--font-sm);">'+escapeHtml(drug)+'</span><button class="medication-remove" data-drug="'+escapeHtml(drug)+'">✕</button></div>'}).join('')||'<p style="font-size:var(--font-xs);color:var(--text-muted);padding:8px;">💊 添加正在服用的药物（用于药物-食物交互检查）</p>'}<button class="btn btn-outline btn-sm btn-block" id="addMedicationBtn" style="margin-top:4px;">➕ 添加药物</button></div><div class="apple-section-title">饮食偏好与禁忌</div><div class="diet-chips" id="dietChips">${dietaryHtml}</div><button id="saveEditBtn" class="btn btn-primary btn-block" style="margin-top:20px;">保存</button>`;
  const modal=showModal(html);
  // Dietary chip toggle
  const selectedDiet=[...(member.dietaryRestrictions||[])];
  document.querySelectorAll('.diet-chip').forEach(chip=>{chip.onclick=()=>{const id=chip.dataset.id;const idx=selectedDiet.indexOf(id);if(idx>=0)selectedDiet.splice(idx,1);else selectedDiet.push(id);chip.classList.toggle('selected',idx<0)}});
  // Chronic condition mutual exclusion: "无" unchecks others, checking any condition unchecks "无"
  var chronicCbs=document.querySelectorAll('#chronicChecks input[type="checkbox"]');
  chronicCbs.forEach(function(cb){cb.onchange=function(){
    if(this.value==='无'&&this.checked){chronicCbs.forEach(function(c){if(c.value!=='无')c.checked=false})}
    else if(this.value!=='无'&&this.checked){chronicCbs.forEach(function(c){if(c.value==='无')c.checked=false})}
  }});
  // Medication add/remove
  var medications=[...(member.medications||[])];
  function renderMedications(){
    var container=document.getElementById('medicationList');
    container.innerHTML='';
    medications.forEach(function(drug){
      var row=document.createElement('div');row.className='medication-row';
      row.innerHTML='<span>💊</span><span style="flex:1;font-size:var(--font-sm);">'+escapeHtml(drug)+'</span><button class="medication-remove" data-drug="'+escapeHtml(drug)+'">✕</button>';
      container.appendChild(row);
      row.querySelector('.medication-remove').onclick=function(){medications=medications.filter(function(d){return d!==drug});renderMedications()};
    });
    if(!medications.length){container.innerHTML='<p style="font-size:var(--font-xs);color:var(--text-muted);padding:8px;">��� 添加正在服用的药物（用于药物-食物交互检查）</p>'}
  }
  document.getElementById('addMedicationBtn').onclick=function(){
    var drug=prompt('请输入药物名称（如：华法林、二甲双胍、优甲乐）：');
    if(!drug||!drug.trim())return;
    medications.push(drug.trim());renderMedications();
  };
  document.querySelectorAll('.medication-remove').forEach(function(b){b.onclick=function(){medications=medications.filter(function(d){return d!==b.dataset.drug});renderMedications()}});
  document.getElementById('saveEditBtn').onclick=()=>{
    const name=document.getElementById('editName').value.trim()||'未命名';
    const age=parseInt(document.getElementById('editAge').value);const gender=document.getElementById('editGender').value;
    const weightVal=parseFloat(document.getElementById('editWeight').value);const heightVal=parseFloat(document.getElementById('editHeight').value);
    const targetWeightVal=parseFloat(document.getElementById('editTargetWeight').value);
    member.name=name;member.age=age>=1&&age<=120?age:member.age;member.gender=gender;
    member.weight=weightVal>=20&&weightVal<=300?weightVal:member.weight;member.height=heightVal>=80&&heightVal<=250?heightVal:member.height;
    member.targetWeight=targetWeightVal>=20&&targetWeightVal<=300?targetWeightVal:(member.targetWeight||member.weight);
    member.healthGoal=document.getElementById('editGoal').value;
    var chronicChecks=document.querySelectorAll('#chronicChecks input[type="checkbox"]:checked');
    var chronics=[];chronicChecks.forEach(function(cb){chronics.push(cb.value)});
    if(chronics.length===0||(chronics.length===1&&chronics[0]==='无')){member.chronicConditions=['无'];member.healthTags=[]}
    else{member.chronicConditions=chronics.filter(function(c){return c!=='无'});member.healthTags=[]}
    if(chronics.indexOf('高血压')>=0)member.healthTags.push('hypertension');
    if(chronics.indexOf('糖尿病')>=0)member.healthTags.push('high_sugar_risk');
    if(chronics.indexOf('高血脂')>=0)member.healthTags.push('high_lipid');
    member.tcmConstitution=document.getElementById('editTCM').value||undefined;
    member.medications=[...medications];
    member.dietaryRestrictions=[...selectedDiet];
    if(!member.waterTarget)member.waterTarget=Math.round(member.weight*30);
    if(isNew)appData.family.members.push(member);saveData();renderMemberBar();renderAll();updateHeaderMode();modal.remove();showToast(`✅ ${escapeHtml(name)} 已保存`);
  };
}
function deleteMemberById(memberId){
  if(appData.family.members.length<=1){showToast('至少需要保留一位家庭成员');return}
  const member=appData.family.members.find(m=>m.id===memberId);if(!member)return;
  showConfirm(`确定删除「${escapeHtml(member.name)}」？其所有记录将被清除。`,function(){delete appData.mealsByMember[memberId];delete appData.historyByMember[memberId];delete appData.weightLogs[memberId];delete appData.mealPlans[memberId];appData.family.members=appData.family.members.filter(m=>m.id!==memberId);if(appData.family.currentMemberId===memberId)appData.family.currentMemberId=appData.family.members[0]?.id||null;saveData();renderMemberBar();renderAll();updateHeaderMode();showToast(`已删除 ${escapeHtml(member.name)}`)})
}

// ═══════════════════════════════════════════
//  SECTION 28: Navigation & UI State
// ═══════════════════════════════════════════
let currentView='home',viewHistory=[],aiModeActive=false;

function renderMemberBar(){
  var c=$('memberListContainer');
  c.innerHTML='<button class="member-chip family-chip" id="familyBtn">👨‍👩‍👧‍👦 全家</button>';
  appData.family.members.forEach(function(m){
    var b=document.createElement('button');
    b.className='member-chip';
    b.textContent=(m.avatar||'👤')+' '+m.name;
    b.onclick=function(){
      appData.family.currentMemberId=m.id;
      destroyCharts();
      renderMemberBar();
      renderAll();
      updateHeaderMode();
    };
    if(appData.family.currentMemberId===m.id)b.classList.add('active');
    c.appendChild(b);
  });
  var addBtn=document.createElement('button');
  addBtn.className='member-chip member-add-chip';
  addBtn.id='addMemberChip';addBtn.textContent='+';
  addBtn.onclick=function(){
    showEditMemberModal({id:'m'+Date.now(),name:'新成员',age:35,gender:'female',weight:60,height:162,healthGoal:'保持健康',healthTags:[],chronicConditions:['无'],waterTarget:1800,avatar:'👩',targetWeight:60,dietaryRestrictions:[]},true);
  };
  c.appendChild(addBtn);
  $('familyBtn').onclick=function(){
    appData.family.currentMemberId='family';
    destroyCharts();
    renderMemberBar();
    renderAll();
    updateHeaderMode();
  };
  if(isFamilyMode())$('familyBtn').classList.add('active');
}

function updateHeaderMode(){
  var h=$('appHeader'),nav=$('footerNav');
  if(isFamilyMode()){
    h.classList.add('family-mode');
    nav.classList.add('family-mode-nav');
  }else{
    h.classList.remove('family-mode');
    nav.classList.remove('family-mode-nav');
  }
}
function updateHeaderAiLabel(){
  var haiBtn=$('headerAiBtn');if(!haiBtn)return;
  var preset=AI_PRESETS.find(function(p){return p.endpoint===aiConfig.endpoint&&p.model===aiConfig.model&&p.name!=='Custom'});
  var label=appSettings.aiMode?'🤖 AI ON':'🤖 AI';
  if(aiConfig.enabled&&aiConfig.apiKey&&preset){label=appSettings.aiMode?(preset.icon+' '+preset.name):('🤖 '+preset.name)}
  haiBtn.textContent=label;
}
function renderAll(){
  try{
    if(currentView==='home'){renderHome();if(typeof postRenderHome==='function'){try{postRenderHome()}catch(e){console.error('postRenderHome error:',e)}}}
    else if(currentView==='ai')renderAi();
    else if(currentView==='meals'){renderMeals();if(typeof postRenderMeals==='function'){try{postRenderMeals()}catch(e){console.error('postRenderMeals error:',e)}}}
    else if(currentView==='stats'){renderStats();if(typeof postRenderStats==='function'){try{postRenderStats()}catch(e){console.error('postRenderStats error:',e)}}}
    else if(currentView==='plan')renderPlan();
    else if(currentView==='history'){renderHistory();if(typeof postRenderHistory==='function'){try{postRenderHistory()}catch(e){console.error('postRenderHistory error:',e)}}}
    else if(currentView==='settings'){renderSettings();if(typeof postRenderSettings==='function'){try{postRenderSettings()}catch(e){console.error('postRenderSettings error:',e)}}}
  }catch(e){
    console.error('Render error in '+currentView+':',e);
    var view=$('view-'+currentView);
    if(view)view.innerHTML='<div class="card empty-state"><div class="empty-icon">⚠️</div><p>页面渲染出错</p><p style="font-size:var(--font-xs);color:var(--rating-red);margin-top:8px;">'+escapeHtml(String(e.message||e))+'</p><p style="font-size:var(--font-xs);">请尝试切换页面或刷新</p></div>';
  }
}
function switchView(name,direction){
  var oldView=$('view-'+currentView),newView=$('view-'+name);
  if(!newView||currentView===name)return;
  destroyCharts();

  // Update nav active state
  document.querySelectorAll('.nav-item').forEach(function(n){n.classList.toggle('active',n.dataset.view===name)});

  // Render BEFORE making visible — avoids DOM rebuild during animation (root cause of flicker)
  currentView=name;
  renderAll();

  // Determine slide direction — going "back" to a previous view slides opposite
  // viewHistory[last] is the view we're leaving; viewHistory[last-1] is the one before it
  var dir=(viewHistory.length>=2&&viewHistory[viewHistory.length-2]===name)?'left':'right';

  if(oldView&&newView&&direction!=='instant'){
    // Reset any running animation, force reflow, then clear inline style so CSS class animations take over
    oldView.style.animation='none';newView.style.animation='none';
    oldView.offsetHeight; // force reflow
    oldView.style.animation='';newView.style.animation='';
    // Apply slide transitions
    oldView.classList.add(dir==='left'?'slide-out-left':'slide-out-right');
    newView.classList.add(dir==='left'?'slide-in-right':'slide-in-left');
    oldView.classList.remove('active');
    newView.classList.add('active');
    // Clean up after transition completes
    setTimeout(function(){
      oldView.classList.remove('slide-out-left','slide-out-right');
      newView.classList.remove('slide-in-right','slide-in-left');
    },120);
  }else{
    // Instant switch (no transition)
    document.querySelectorAll('.view').forEach(function(v){v.classList.remove('active')});
    newView.classList.add('active');
  }

  var aiToggle=$('fabAiToggle');if(aiToggle)aiToggle.classList.toggle('active',name==='ai');
  viewHistory.push(currentView);
  if(viewHistory.length>10)viewHistory.shift();
}

// ═══════════════════════════════════════════
//  SECTION 29: FAB Logic
// ═══════════════════════════════════════════
function setupFAB(){
  var fab=$('fabFloat'),menu=$('fabMenu'),backdrop=$('fabBackdrop'),content=$('mainContent');
  var menuOpen=false;
  function closeMenu(){
    menuOpen=false;
    menu.classList.remove('open');
    backdrop.classList.remove('open');
    fab.textContent='+';
    fab.style.transform='';
  }
  var fabDebounce=false;
  fab.onclick=function(){
    if(fabDebounce)return;fabDebounce=true;
    menuOpen=!menuOpen;
    if(menuOpen){
      menu.classList.add('open');
      backdrop.classList.add('open');
      fab.textContent='✕';
      fab.style.transform='rotate(45deg)';
    }else{closeMenu()}
    setTimeout(function(){fabDebounce=false},300);
  };
  backdrop.onclick=closeMenu;
  $('fabCamera').onclick=function(){closeMenu();openPhotoRecognition()};
  $('fabManual').onclick=function(){closeMenu();window.showFoodSelectorModal('加餐')};
  // Shrink FAB on scroll (rAF-throttled), restore after idle
  var scrollTicking=false,scrollTimer;
  content.addEventListener('scroll',function(){
    if(!scrollTicking){
      requestAnimationFrame(function(){
        fab.classList.add('shrunk');scrollTicking=false;
      });
      scrollTicking=true;
    }
    clearTimeout(scrollTimer);
    scrollTimer=setTimeout(function(){fab.classList.remove('shrunk')},300);
  },{passive:true});
}

function setupAIToggle(){
  var aiToggle=$('fabAiToggle');if(!aiToggle)return;
  var longPressTimer;
  aiToggle.onclick=function(){
    if(currentView==='ai'){switchView('home');return;}
    switchView('ai');
  };
  // Long press to toggle AI mode on/off
  aiToggle.addEventListener('pointerdown',function(e){
    longPressTimer=setTimeout(function(){
      appSettings.aiMode=!appSettings.aiMode;
      aiToggle.classList.toggle('active',appSettings.aiMode);
      saveSettings();
      if(currentView==='home')renderAll();
      showToast(appSettings.aiMode?'🤖 AI智能模式已开启':'AI智能模式已关闭');
      haptic('medium');
    },600);
  });
  aiToggle.addEventListener('pointerup',function(){clearTimeout(longPressTimer)});
  aiToggle.addEventListener('pointerleave',function(){clearTimeout(longPressTimer)});
}

// ═══════════════════════════════════════════
//  SECTION 30: Apple Animations
// ═══════════════════════════════════════════
function staggerCards(){
  const cards=document.querySelectorAll('#mainContent .card');cards.forEach((card,i)=>{card.classList.add('stagger-in');card.style.animationDelay=(i*0.05)+'s'});
}
// ═══════════════════════════════════════════
//  SECTION 31: Reminders
// ═══════════════════════════════════════════
let reminderInterval=null;
function requestReminderPermission(){if('Notification' in window&&Notification.permission==='default')Notification.requestPermission()}
function setupReminders(){
  if(reminderInterval)clearInterval(reminderInterval);
  reminderInterval=setInterval(()=>{if(!('Notification' in window)||Notification.permission!=='granted')return;const now=new Date();const h=now.getHours(),m=now.getMinutes();if(appSettings.reminders.meals){if(h===7&&m===30)new Notification('NutriGuard 🥗',{body:'早餐时间到！记得记录早餐哦~',icon:'🥗'});if(h===12&&m===0)new Notification('NutriGuard 🍱',{body:'午餐时间！来记录你的午餐吧~',icon:'🍱'});if(h===18&&m===30)new Notification('NutriGuard 🍲',{body:'晚餐时间！记得均衡饮食~',icon:'🍲'})}if(appSettings.reminders.water&&m===0)new Notification('NutriGuard 💧',{body:'记得喝水哦！',icon:'💧'})},60000);
}

// ═══════════════════════════════════════════
//  SECTION 32: Midnight Handler
// ═══════════════════════════════════════════
let lastCheckedDate=todayStr();
function setupMidnightCheck(){
  setInterval(function(){
    var current=todayStr();
    if(current===lastCheckedDate)return;
    // Date changed — save yesterday's score for all members
    var yesterday=lastCheckedDate;
    appData.family.members.forEach(function(m){
      if(!appData.historyByMember[m.id])appData.historyByMember[m.id]={};
      var ydayData=appData.mealsByMember[m.id]&&appData.mealsByMember[m.id][yesterday];
      if(ydayData&&ydayData.meals&&ydayData.meals.length&&!appData.historyByMember[m.id][yesterday]){
        var n={cal:0,protein:0,fat:0,carbs:0,fiber:0};
        ydayData.meals.forEach(function(ml){
          ml.foods.forEach(function(f){
            var p=f.portion||1;
            n.cal+=f.cal*p;n.protein+=f.protein*p;n.fat+=f.fat*p;n.carbs+=f.carbs*p;n.fiber+=f.fiber*p;
          });
        });
        appData.historyByMember[m.id][yesterday]=calcScoreFromNutrients(n,calcMacros(m),m,ydayData.water||0);
      }
    });
    saveData();
    lastCheckedDate=current;
    if(document.visibilityState==='visible')renderAll();
  },60000);
}

// ═══════════════════════════════════════════
//  SECTION 33: Pull-to-Refresh
// ═══════════════════════════════════════════
function setupPullToRefresh(){
  const c=document.getElementById('mainContent');let startY=0,pulling=false;
  c.addEventListener('touchstart',e=>{if(c.scrollTop<=0){startY=e.touches[0].clientY;pulling=true}},{passive:true});
  c.addEventListener('touchmove',e=>{if(!pulling)return;if(e.touches[0].clientY-startY>60)document.getElementById('pullIndicator').style.display='block'},{passive:true});
  c.addEventListener('touchend',()=>{if(pulling){document.getElementById('pullIndicator').style.display='none';pulling=false}});
}

// ═══════════════════════════════════════════
//  SECTION 34: Chart.js Fallback Check
// ═══════════════════════════════════════════
function checkChartAvailability(){
  if(typeof Chart==='undefined'){console.warn('Chart.js not loaded — charts will show static data');document.addEventListener('chart-fallback',e=>{const container=e.detail.container;if(container)container.innerHTML='<div style="text-align:center;color:var(--text-muted);padding:20px;">📊 图表加载中...</div>'})}
}

// ═══════════════════════════════════════════
//  SECTION 0C: Onboarding System
// ═══════════════════════════════════════════
let onboardingComplete = false;
const ONBOARDING_KEY = 'nutriguard_onboarded_v1';

function checkOnboarding(){
  try{onboardingComplete=!!localStorage.getItem(ONBOARDING_KEY)}catch(e){onboardingComplete=false}
  if(!onboardingComplete) setTimeout(showOnboarding, 800);
}

// ═══════════════════════════════════════════
// PHASE 1: Setup Wizard (3-step modal)
// ═══════════════════════════════════════════
function showOnboarding(){
  var currentMember=getCurrentMember()||(appData.family.members[0]);
  var stepIdx=0;
  var goals=[{id:'weight_loss',icon:'⚖️',label:'减重控卡'},{id:'muscle',icon:'💪',label:'增肌塑形'},{id:'health',icon:'❤️',label:'日常保健'},{id:'disease',icon:'🏥',label:'慢病管理'}];
  var tcmTypes=[{id:'qi_deficient',icon:'😮‍💨',label:'易疲劳气短'},{id:'yang_deficient',icon:'🥶',label:'怕冷手脚凉'},{id:'yin_deficient',icon:'🥵',label:'口干手心热'},{id:'phlegm_damp',icon:'😰',label:'体胖痰多'},{id:'damp_heat',icon:'😓',label:'面油口苦'},{id:'neutral',icon:'😊',label:'以上均无'}];
  var steps=[
    {icon:'🥗',title:'欢迎使用智食安',desc:'AI驱动的全家膳食管家\n记录每一餐，守护全家健康',btn:'开始设置'},
    {icon:'🎯',title:'选择健康目标',desc:'',btn:'下一步',hasGoal:true},
    {icon:'🏯',title:'快速体质辨识',desc:'根据最明显的特征选择体质偏向',btn:'开始使用',hasTCM:true}
  ];
  var overlay=document.createElement('div');overlay.className='onboarding-overlay';overlay.id='onboardingOverlay';
  function renderStep(){
    var s=steps[stepIdx];
    var extraHtml='';
    if(s.hasGoal){
      extraHtml='<div style="display:grid;grid-template-columns:1fr 1fr;gap:8px;margin-top:8px;">'+goals.map(function(g){return'<button class="onboard-goal-btn" data-goal="'+g.id+'" style="padding:10px;border-radius:12px;border:1.5px solid var(--border);background:var(--bg-card);cursor:pointer;font-size:var(--font-sm);">'+g.icon+' '+g.label+'</button>'}).join('')+'</div>';
    }else if(s.hasTCM){
      extraHtml='<div style="display:grid;grid-template-columns:1fr 1fr;gap:6px;margin-top:8px;">'+tcmTypes.map(function(t){return'<button class="onboard-tcm-btn" data-tcm="'+t.id+'" style="padding:8px;border-radius:12px;border:1.5px solid var(--border);background:var(--bg-card);cursor:pointer;font-size:var(--font-xs);">'+t.icon+' '+t.label+'</button>'}).join('')+'</div>';
    }
    overlay.innerHTML='<div class="onboarding-card"><div class="onboarding-step active"><div class="onboarding-icon">'+s.icon+'</div><h3 style="margin-bottom:8px;">'+s.title+'</h3>'+(s.desc?'<p style="font-size:var(--font-sm);color:var(--text-secondary);line-height:1.6;white-space:pre-line;">'+s.desc+'</p>':'')+extraHtml+'<div class="onboarding-dots">'+steps.map(function(_,i){return'<div class="onboarding-dot'+(i===stepIdx?' active':'')+'"></div>'}).join('')+'</div><button class="btn btn-primary btn-block" id="onboardNextBtn">'+s.btn+'</button>'+ '<button class="btn btn-outline btn-sm btn-block" id="onboardSkipBtn" style="margin-top:8px;">跳过引导</button>' +'</div></div>';
    document.body.appendChild(overlay);
    overlay.querySelectorAll('.onboard-goal-btn').forEach(function(btn){btn.onclick=function(){overlay.querySelectorAll('.onboard-goal-btn').forEach(function(b){b.classList.remove('selected');b.style.borderColor='var(--border)'});btn.classList.add('selected');btn.style.borderColor='var(--green)'}});
    overlay.querySelectorAll('.onboard-tcm-btn').forEach(function(btn){btn.onclick=function(){overlay.querySelectorAll('.onboard-tcm-btn').forEach(function(b){b.classList.remove('selected');b.style.borderColor='var(--border)'});btn.classList.add('selected');btn.style.borderColor='var(--green)'}});
    overlay.querySelector('#onboardNextBtn').onclick=function(){
      if(s.hasGoal&&currentMember){var sel=overlay.querySelector('.onboard-goal-btn.selected');if(sel)currentMember.healthGoal=sel.dataset.goal}
      if(s.hasTCM&&currentMember){var sel2=overlay.querySelector('.onboard-tcm-btn.selected');if(sel2)currentMember.tcmConstitution=sel2.dataset.tcm}
      stepIdx++;if(stepIdx>=steps.length){finishWizard();return}renderStep();
    };
    var skipBtn=overlay.querySelector('#onboardSkipBtn');if(skipBtn)skipBtn.onclick=finishWizard;
  }
  function finishWizard(){
    overlay.remove();saveData();renderAll();
    localStorage.setItem(ONBOARDING_KEY,'1');
    onboardingComplete=true;
    showToast('✅ 设置完成！','success');
    setTimeout(function(){
      var member=getCurrentMember();
      if(member)showEditMemberModal(member);
    },600);
    setTimeout(function(){startFeatureTour();},1200);
  }
  renderStep();
}

// ═══════════════════════════════════════════
function startFeatureTour(){
  // Switch to individual member mode so tour targets exist
  if(isFamilyMode()&&appData.family.members.length>0){
    appData.family.currentMemberId=appData.family.members[0].id;
    renderMemberBar();renderAll();updateHeaderMode();
  }
  var tourSteps=[
    {id:'intro',type:'center'},
    {id:'score_card',icon:'📊',title:'膳食评分卡',desc:'这是您的每日饮食评分。\n🟢 80-100 分：饮食均衡，继续保持！\n🟡 60-79 分：基本达标，还需优化\n🔴 60分以下：需要调整饮食结构\n\n没有数据时显示"暂无数据"，记录饮食后评分自动更新。',target:function(){return document.querySelector('#view-home .card-hero')},pos:'bottom'},
    {id:'member_bar',icon:'👨‍👩‍👧‍👦',title:'家庭成员切换',desc:'点击这里可以切换查看不同家庭成员的饮食数据。\n\n👤 选择个人查看专属评分\n🏠 "全家"模式查看家庭总览\n➕ 点击+号添加新成员\n\n每个成员有独立的健康档案和饮食记录。',target:function(){return $('memberListContainer')},pos:'bottom'},
    {id:'today_meals',icon:'🍽️',title:'今日饮食记录',desc:'这里展示您今天记录的所有餐食。\n\n📋 按早餐→午餐→晚餐→加餐排序\n🟢绿色=推荐  🟡黄色=适量  🔴红色=少吃\n\n点击食物可查看详情，长按可删除。',target:function(){return document.querySelector('#view-home #todayMealsCard') || document.querySelector('#view-home .meal-card') || document.querySelector('#view-home .empty-state')},pos:'top'},
    {id:'water_track',icon:'💧',title:'饮水追踪',desc:'快速记录每日饮水情况。\n\n💧 点击水量按钮快速添加\n📊 查看今日饮水进度\n🎯 每日目标因人而异\n\n充足的水分摄入对健康至关重要！',target:function(){return document.querySelector('#view-home .water-row') || document.querySelector('#view-home .water-btn') || document.querySelector('#view-home .progress-bar')},pos:'top'},
    {id:'fab',icon:'➕',title:'快速记录入口',desc:'这是最重要的按钮！点击这里可以：\n\n📸 拍照识别食物（AI视觉）\n🔍 搜索食物数据库\n📝 手动添加自定义食物\n⏱️ 快速记录最近食物\n\n记录越详细，评分越精准！',target:function(){return $('fabFloat')},pos:'top'},
    {id:'bottom_nav',icon:'📍',title:'功能导航栏',desc:'在这里切换不同的功能页面：\n\n🏠 首页 - 评分总览与饮食摘要\n🤖 AI智能 - AI推荐、分析、食谱\n📝 记录 - 详细的饮食记录管理\n📊 分析 - 营养摄入分析图表\n📅 计划 - 制定膳食计划\n📜 历史 - 查看历史记录\n⚙️ 设置 - 个性化配置',target:function(){return $('footerNav')},pos:'top'},
    {id:'header_ai',icon:'🤖',title:'AI智能功能',desc:'点击这里进入AI智能页面，体验：\n\n🎯 AI智能推荐 - 个性化餐食推荐\n📋 AI饮食分析 - 营养结构深度分析\n📖 AI饮食日记 - 自动生成饮食日记\n🍲 剩菜食谱 - 用现有食材生成食谱\n📚 中国地方食谱 - 各地美食浏览\n📸 拍照识别 - AI视觉食物识别',target:function(){return $('headerAiBtn')},pos:'bottom'}
  ];
  var currentTourStep=0;
  var spotlightEl=null,tooltipEl=null;
  var tourKey='ng_tour_v3';

  if(localStorage.getItem(tourKey))return;

  var content=$('mainContent');if(content)content.scrollTop=0;

  function cleanupOverlays(){
    if(spotlightEl){spotlightEl.remove();spotlightEl=null;}
    if(tooltipEl){tooltipEl.remove();tooltipEl=null;}
  }

  function showIntroCard(){
    try{
    cleanupOverlays();
    var introCard=document.createElement('div');
    introCard.className='tour-tooltip tour-tooltip-intro';
    introCard.style.cssText='left:50%;top:50%;transform:translate(-50%,-50%);max-width:360px;width:calc(100vw - 40px);text-align:center;animation-name:tourEntrance;animation-duration:0.5s;animation-timing-function:var(--ease-out-expo);animation-fill-mode:forwards;z-index:9999;';
    introCard.innerHTML='<div style="font-size:3.5rem;margin-bottom:8px;">🍽️</div><div style="font-size:var(--font-xl);font-weight:var(--font-weight-black);margin-bottom:4px;color:var(--text-primary);">欢迎使用 智食安</div><div style="font-size:var(--font-xs);color:var(--text-muted);margin-bottom:16px;">NutriGuard · 家庭膳食管家</div><div style="font-size:var(--font-sm);color:var(--text-secondary);line-height:1.8;margin-bottom:20px;text-align:left;padding:0 12px;">✨ 接下来将为您介绍主要功能：<br>📊 膳食评分 · 👨‍👩‍👧‍👦 家庭管理<br>🍽️ 饮食记录 · 💧 饮水追踪<br>🤖 AI智能 · 📸 拍照识别<br><br>只需8步，快速上手！</div><div class="tour-dots">'+tourSteps.filter(function(s){return s.id!=='intro'}).map(function(_,i){return'<div class="tour-dot"></div>'}).join('')+'</div><div class="tour-buttons"><button class="tour-btn tour-btn-ghost" id="tourSkipBtn">跳过引导</button><button class="tour-btn tour-btn-primary" id="tourStartBtn">开始引导 ✨</button></div>';
    document.body.appendChild(introCard);
    var skipBtn=introCard.querySelector('#tourSkipBtn');
    var startBtn=introCard.querySelector('#tourStartBtn');
    if(skipBtn)skipBtn.onclick=finishTour;
    if(startBtn)startBtn.onclick=function(){introCard.remove();currentTourStep++;showTourStep();};
    setTimeout(function(){
      var backdropClick=function(e){if(!introCard.contains(e.target)&&e.target!==introCard){introCard.remove();document.removeEventListener('click',backdropClick);}};
      document.addEventListener('click',backdropClick);
    },100);
    haptic('medium');
    }catch(e){console.error('Intro card error:',e);finishTour();}
  }

  function showTourStep(){
    try{
    var step=tourSteps[currentTourStep];
    if(step.type==='center'){showIntroCard();return;}

    var target=step.target();
    if(!target){
      if(!step._retryCount)step._retryCount=0;
      if(step._retryCount<8){
        step._retryCount++;
        setTimeout(function(){showTourStep();},350);
        return;
      }
      nextStep();return;
    }

    cleanupOverlays();

    target.scrollIntoView&&target.scrollIntoView({behavior:'smooth',block:'center'});

    setTimeout(function(){
      var rect=target.getBoundingClientRect();
      var phone=document.querySelector('.phone');
      var phoneRect=phone?phone.getBoundingClientRect():{left:0,top:0,right:window.innerWidth,bottom:window.innerHeight};

      // Clamp target rect to phone bounds
      var tLeft=Math.max(rect.left,phoneRect.left);
      var tTop=Math.max(rect.top,phoneRect.top);
      var tRight=Math.min(rect.right,phoneRect.right);
      var tBottom=Math.min(rect.bottom,phoneRect.bottom);

      // Spotlight glow ring around target
      var pad=6;
      spotlightEl=document.createElement('div');
      spotlightEl.className='tour-spotlight';
      spotlightEl.style.cssText='left:'+(rect.left-pad)+'px;top:'+(rect.top-pad)+'px;width:'+(rect.width+pad*2)+'px;height:'+(rect.height+pad*2)+'px;border-radius:'+(Math.min(rect.width,rect.height)>60?'18px':'12px')+';';
      document.body.appendChild(spotlightEl);

      // Tooltip sizing
      var tw=Math.min(280,phoneRect.width-32);
      var th=200; // approximate tooltip height

      // Smart positioning: try preferred pos, fallback to alternative
      var tooltipTop,tooltipLeft,arrowClass='';
      var gap=16;
      var prefPos=step.pos||'bottom';

      // Calculate space available in each direction
      var spaceTop=tTop-phoneRect.top;
      var spaceBottom=phoneRect.bottom-tBottom;
      var spaceLeft=tLeft-phoneRect.left;
      var spaceRight=phoneRect.right-tRight;

      // Auto-select best position if preferred has no room
      var actualPos=prefPos;
      if(prefPos==='top'&&spaceTop<th+gap+20)actualPos='bottom';
      else if(prefPos==='bottom'&&spaceBottom<th+gap+20)actualPos='top';
      else if(prefPos==='left'&&spaceLeft<tw+gap)actualPos='right';
      else if(prefPos==='right'&&spaceRight<tw+gap)actualPos='left';

      // Re-check after swap
      if(actualPos==='top'&&spaceTop<th+gap+20)actualPos='bottom';
      if(actualPos==='bottom'&&spaceBottom<th+gap+20)actualPos='top';

      if(actualPos==='top'){
        tooltipTop=Math.max(phoneRect.top+8,tTop-th-gap);
        tooltipLeft=tLeft+(rect.width/2)-tw/2;
        arrowClass='tour-arrow-bottom';
      }else if(actualPos==='bottom'){
        tooltipTop=tBottom+gap;
        tooltipLeft=tLeft+(rect.width/2)-tw/2;
        arrowClass='tour-arrow-top';
      }else if(actualPos==='left'){
        tooltipTop=tTop+(rect.height/2)-th/2;
        tooltipLeft=Math.max(phoneRect.left+8,tLeft-tw-gap);
        arrowClass='tour-arrow-right';
      }else{
        tooltipTop=tTop+(rect.height/2)-th/2;
        tooltipLeft=tRight+gap;
        arrowClass='tour-arrow-left';
      }

      // Clamp within phone boundaries
      tooltipLeft=Math.max(phoneRect.left+8,Math.min(tooltipLeft,phoneRect.right-tw-8));
      tooltipTop=Math.max(phoneRect.top+8,Math.min(tooltipTop,phoneRect.bottom-th-8));

      tooltipEl=document.createElement('div');
      tooltipEl.className='tour-tooltip '+arrowClass;
      tooltipEl.style.cssText='left:'+tooltipLeft+'px;top:'+tooltipTop+'px;max-width:'+tw+'px;';
      tooltipEl.innerHTML='<span class="tour-icon">'+step.icon+'</span><div class="tour-title">'+step.title+'</div><div class="tour-desc" style="white-space:pre-line;">'+step.desc+'</div><div class="tour-dots">'+tourSteps.filter(function(s){return s.id!=='intro'}).map(function(_,i){return'<div class="tour-dot'+(i===(currentTourStep-1)?' active':'')+'"></div>'}).join('')+'</div><div class="tour-buttons"><button class="tour-btn tour-btn-ghost" id="tourPrevBtn">◀</button><button class="tour-btn tour-btn-primary" id="tourNextBtn">'+(currentTourStep<tourSteps.length-1?'下一步 ▶':'完成 ✅')+'</button></div><button class="tour-btn tour-btn-ghost" id="tourSkipBtn2" style="display:block;margin:6px auto 0;font-size:var(--font-xs);">跳过</button>';
      document.body.appendChild(tooltipEl);

      var nextBtn=tooltipEl.querySelector('#tourNextBtn');
      var prevBtn=tooltipEl.querySelector('#tourPrevBtn');
      var skipBtn2=tooltipEl.querySelector('#tourSkipBtn2');
      if(nextBtn)nextBtn.onclick=function(){nextStep();};
      if(prevBtn)prevBtn.onclick=function(){currentTourStep=Math.max(1,currentTourStep-1);showTourStep();};
      if(skipBtn2)skipBtn2.onclick=finishTour;

      haptic('light');
    },450);
    }catch(e){console.error('Tour step error:',e);nextStep();}
  }

  function nextStep(){
    currentTourStep++;
    if(currentTourStep>=tourSteps.length){finishTour();return;}
    showTourStep();
  }

  function finishTour(){
    cleanupOverlays();
    localStorage.setItem(tourKey,'1');
    showToast('🎉 引导完成！随时可在设置中重新查看','success');
    haptic('success');
  }

  try{showToast('📖 功能引导开始','info')}catch(e){}
  setTimeout(function(){showTourStep();},600);
}

// ═══════════════════════════════════════════
//  SECTION 0D: Achievement System
// ═══════════════════════════════════════════
const ACHIEVEMENTS = [
  {id:'first_meal',icon:'🍽️',name:'初次记录',desc:'完成第一次饮食记录',check:()=>getTotalMealCount()>=1},
  {id:'week_streak',icon:'🔥',name:'连续7天',desc:'连续7天记录饮食',check:()=>getLongestStreak()>=7},
  {id:'score_90',icon:'⭐',name:'评分达人',desc:'单日评分达到90分',check:()=>getMaxScore()>=90},
  {id:'water_master',icon:'💧',name:'饮水达人',desc:'单日饮水达标(>=目标80%)',check:()=>checkWaterAchievement()},
  {id:'variety_10',icon:'🌈',name:'饮食多样性',desc:'7天内摄入超过10种不同食物',check:()=>getFoodVariety(7)>=10},
  {id:'protein_king',icon:'💪',name:'蛋白质之王',desc:'单日蛋白质摄入达标(>=目标90%)',check:()=>checkProteinAchievement()},
  {id:'family_chef',icon:'👨‍👩‍👧‍👦',name:'家庭主厨',desc:'使用全家模式记录共享餐桌',check:()=>checkFamilyChef()},
  {id:'plan_master',icon:'📋',name:'计划达人',desc:'使用膳食计划并成功执行',check:()=>checkPlanExecuted()}
];

function getUnlockedAchievements(){
  try{return JSON.parse(localStorage.getItem('nutriguard_achievements')||'[]')}catch(e){return[]}
}
function unlockAchievement(id){
  const unlocked = getUnlockedAchievements();
  if(unlocked.includes(id)) return;
  unlocked.push(id);
  localStorage.setItem('nutriguard_achievements', JSON.stringify(unlocked));
  const ach = ACHIEVEMENTS.find(a=>a.id===id);
  if(ach) showToast('🏆 解锁成就: '+ach.icon+' '+ach.name);
}

function checkAndUnlockAchievements(){
  ACHIEVEMENTS.forEach(function(ach){
    var unlocked = getUnlockedAchievements();
    if(!unlocked.includes(ach.id) && ach.check()){
      unlockAchievement(ach.id);
    }
  });
}

// Achievement check helpers
function getTotalMealCount(){
  var count = 0;
  for(var mid in appData.mealsByMember){
    for(var day in appData.mealsByMember[mid]){
      count += (appData.mealsByMember[mid][day].meals||[]).length;
    }
  }
  return count;
}
function getLongestStreak(){
  var allDays = new Set();
  for(var mid in appData.mealsByMember){
    for(var day in appData.mealsByMember[mid]){
      if(appData.mealsByMember[mid][day].meals&&appData.mealsByMember[mid][day].meals.length) allDays.add(day);
    }
  }
  var days = Array.from(allDays).sort();
  var longest=0, current=0, prev='';
  days.forEach(function(d){
    if(!prev){current=1}
    else{
      var diff = (new Date(d)-new Date(prev))/86400000;
      if(diff===1) current++;
      else {longest=Math.max(longest,current);current=1}
    }
    prev=d;
  });
  return Math.max(longest,current);
}
function getMaxScore(){
  var max=0;
  for(var mid in appData.historyByMember){
    for(var day in appData.historyByMember[mid]){
      max = Math.max(max, appData.historyByMember[mid][day]||0);
    }
  }
  return max;
}
function checkWaterAchievement(){
  var m = getCurrentMember(); if(!m) return false;
  var td = getTodayData(m.id);
  return (td.water||0) >= (m.waterTarget||2000)*0.8;
}
function getFoodVariety(days){
  var foods = new Set();
  var cutoff = new Date(Date.now()-days*86400000).toISOString().slice(0,10);
  for(var mid in appData.mealsByMember){
    for(var day in appData.mealsByMember[mid]){
      if(day<cutoff) continue;
      (appData.mealsByMember[mid][day].meals||[]).forEach(function(ml){
        ml.foods.forEach(function(f){ foods.add(f.name); });
      });
    }
  }
  return foods.size;
}
function checkProteinAchievement(){
  var m = getCurrentMember(); if(!m) return false;
  var n = getCurrentNutrients(), macros = calcMacros(m);
  return n.protein >= macros.protein*0.9 && n.cal>0;
}
function checkFamilyChef(){
  for(var mid in appData.mealsByMember){
    for(var day in appData.mealsByMember[mid]){
      var hasFamily = (appData.mealsByMember[mid][day].meals||[]).some(function(ml){return ml.familyRecorded});
      if(hasFamily) return true;
    }
  }
  return false;
}
function checkPlanExecuted(){
  for(var mid in appData.mealPlans){
    var memberPlans = appData.mealPlans[mid];
    for(var date in memberPlans){
      if(!memberPlans[date]||!memberPlans[date].length) continue;
      var dayData = appData.mealsByMember[mid]&&appData.mealsByMember[mid][date];
      if(dayData&&dayData.meals&&dayData.meals.length) return true;
    }
  }
  return false;
}

function renderAchievements(compact){
  var unlocked = getUnlockedAchievements();
  if(compact){
    var newUnlocks = ACHIEVEMENTS.filter(function(a){return unlocked.includes(a.id)});
    if(!newUnlocks.length) return '';
    return '<div class="apple-section-title" style="margin-top:12px;">🏆 已解锁成就</div><div style="display:flex;flex-wrap:wrap;gap:6px;">'+newUnlocks.slice(-6).map(function(a){return '<span class="achievement-badge">'+a.icon+' '+a.name+'</span>';}).join('')+'</div>';
  }
  var html = '<div class="achievement-grid">';
  ACHIEVEMENTS.forEach(function(a){
    var isUnlocked = unlocked.includes(a.id);
    html += '<div class="achievement-card'+(isUnlocked?' unlocked':' locked')+'"><span class="ach-icon">'+a.icon+'</span><span class="ach-name">'+a.name+'</span><span class="ach-desc">'+a.desc+'</span></div>';
  });
  html += '</div>';
  return html;
}

// ═══════════════════════════════════════════
//  SECTION 0E: Offline AI Fallback Engine
// ═══════════════════════════════════════════
function localDietaryAnalysis(){
  var m = getCurrentMember(); if(!m) return null;
  var n = getCurrentNutrients(), macros = calcMacros(m);
  var score = computeScore(m), ri = getRatingInfo(score);
  var good=[], improvements=[], suggestions=[];
  if(n.cal>0&&n.cal>=macros.cal*0.6&&n.cal<=macros.cal*1.1) good.push('热量摄入在合理范围内');
  if(n.protein>=macros.protein*0.7) good.push('蛋白质摄入充足');
  if(n.fiber>=25) good.push('膳食纤维摄入充足，有助于肠道健康');
  if(n.cal===0) improvements.push('今日尚未记录饮食');
  else{
    if(n.cal>macros.cal*1.3) improvements.push('热量摄入偏高，建议减少主食或油脂');
    if(n.cal<macros.cal*0.3) improvements.push('热量摄入不足，请保证三餐规律');
    if(n.protein<macros.protein*0.4) improvements.push('蛋白质摄入不足');
    if(n.fiber<15) improvements.push('膳食纤维不足，建议多吃蔬菜和全谷物');
  }
  if(m.age>=60) suggestions.push('建议增加钙质食物：牛奶、豆腐、小鱼干');
  else if(m.age<40) suggestions.push('保持蛋白质摄入，维持肌肉量');
  if((m.dietaryRestrictions||[]).includes('vegetarian')) suggestions.push('素食者注意补充维生素B12和铁');
  suggestions.push('保证每天饮水'+(m.waterTarget||2000)+'ml');
  suggestions.push('每天摄入5种以上不同颜色的蔬菜水果');
  var seasonal = getSeasonalBoost();
  suggestions.push(seasonal.emoji+' '+seasonal.label+': '+seasonal.tip);
  return {score:score, good:good.slice(0,3), improvements:improvements.slice(0,3), suggestions:suggestions.slice(0,4)};
}

function localMealRecommendation(){
  var m = getCurrentMember(); if(!m) return null;
  var breakfast = generateBreakfast();
  var lunch = smartMeal('午餐',m);
  var dinner = smartMeal('晚餐',m);
  var seasonal = getSeasonalBoost();
  return {
    breakfast: breakfast.map(function(f){return{name:f.name,reason:getAgeGroup(m)}}),
    lunch: lunch.foods.map(function(f){return{name:f.name,reason:'营养均衡搭配'}}),
    dinner: dinner.foods.map(function(f){return{name:f.name,reason:'轻量易消化'}}),
    summary: seasonal.emoji+' '+seasonal.label+'·本地智能推荐·'+seasonal.tip
  };
}

function localScenario(scenarioId){
  var scenario = SPECIAL_SCENARIOS.find(function(s){return s.id===scenarioId});
  if(!scenario) return null;
  var m = getCurrentMember(), isElder = m&&m.age>=60;
  var results = {
    social: {advice:['餐前喝一杯水增加饱腹感','优先选择清淡、蒸煮类菜品','控制饮酒，每杯酒配一杯水'],recommendedFoods:[{name:'清蒸鱼',cal:140,protein:22,fat:4,carbs:2,fiber:0,reason:'低脂高蛋白'},{name:'凉拌木耳',cal:50,protein:2,fat:2,carbs:6,fiber:4,reason:'清爽解腻'},{name:'白粥',cal:80,protein:2,fat:0,carbs:18,fiber:0.5,reason:'餐后养护肠胃'}],summary:'应酬前做好防护，选择清淡菜品，多喝水'},
    overtime: {advice:['选择高蛋白、低GI的夜宵','避免油炸和高糖食物','控制夜宵份量在200卡路里以内'],recommendedFoods:[{name:'希腊酸奶',cal:100,protein:10,fat:5,carbs:6,fiber:0,reason:'高蛋白易消化'},{name:'坚果30g',cal:180,protein:5,fat:16,carbs:6,fiber:3,reason:'健康脂肪提供能量'},{name:'香蕉',cal:105,protein:1,fat:0,carbs:27,fiber:3,reason:'补充钾和能量'}],summary:'加班夜宵选择高蛋白低GI食物，控制在200卡路里以内'},
    menstrual: {advice:['多摄入含铁丰富的食物','温热饮品有助于缓解不适','减少咖啡因和生冷食物'],recommendedFoods:[{name:'红枣5颗',cal:80,protein:1,fat:0,carbs:18,fiber:3,reason:'补气血'},{name:'菠菜',cal:35,protein:3,fat:0,carbs:5,fiber:2,reason:'富含铁'},{name:'银耳羹',cal:60,protein:1,fat:0,carbs:14,fiber:4,reason:'温润滋养'}],summary:'温热饮食，多补铁，减少生冷'},
    picky: {advice:['将食物做成有趣的形状','让孩子参与食物准备过程','用游戏化的方式介绍新食物'],recommendedFoods:[{name:'小笼包4个',cal:250,protein:12,fat:10,carbs:28,fiber:1,reason:'小巧可爱'},{name:'蒸南瓜',cal:40,protein:1,fat:0,carbs:10,fiber:2,reason:'色彩鲜艳口感软糯'},{name:'草莓150g',cal:50,protein:1,fat:0,carbs:12,fiber:3,reason:'酸甜可口'}],summary:'趣味性儿童餐，色彩丰富吸引孩子'}
  };
  return results[scenarioId]||{advice:['请尝试其他场景'],recommendedFoods:[],summary:''};
}

// ═══════════════════════════════════════════
//  SECTION 0F: API Key Encryption (basic obfuscation at rest)
// ═══════════════════════════════════════════
var ENC_SALT = 'nutriguard_salt_v1';
function maskApiKey(key){
  if(!key) return '';
  if(key.length<=8) return '****';
  return key.slice(0,4)+'****'+key.slice(-4);
}
function obfuscateKey(key){
  if(!key) return '';
  var result='';
  for(var i=0;i<key.length;i++){
    result+=String.fromCharCode(key.charCodeAt(i)^ENC_SALT.charCodeAt(i%ENC_SALT.length));
  }
  return btoa(result);
}
function deobfuscateKey(encoded){
  if(!encoded) return '';
  try{
    var decoded=atob(encoded),result='';
    for(var i=0;i<decoded.length;i++){
      result+=String.fromCharCode(decoded.charCodeAt(i)^ENC_SALT.charCodeAt(i%ENC_SALT.length));
    }
    return result;
  }catch(e){return ''}
}

// ═══════════════════════════════════════════
//  SECTION 0G: Nutrient Detail Estimates
// ═══════════════════════════════════════════
function estimateMicronutrients(meals,m){
  var est = {vitA:0,vitC:0,vitD:0,vitB12:0,calcium:0,iron:0,zinc:0,sodium:0,potassium:0,saturatedFat:0,addedSugar:0};
  var allFoods = [];
  meals.forEach(function(ml){ml.foods.forEach(function(f){allFoods.push(f)})});
  allFoods.forEach(function(f){
    var p = f.portion||1;
    // Rough estimates based on food categories
    var tags = f.tags||[];
    if(tags.includes('vegetable')){
      est.vitA+=80*p; est.vitC+=15*p; est.calcium+=40*p; est.iron+=1.5*p; est.potassium+=300*p;
    }
    if(tags.includes('fruit')){
      est.vitC+=30*p; est.potassium+=200*p; est.vitA+=20*p;
    }
    if(tags.includes('dairy')){
      est.calcium+=250*p; est.vitD+=2*p; est.vitB12+=1*p; est.saturatedFat+=5*p;
    }
    if(tags.includes('lean_protein')||tags.includes('seafood')){
      est.iron+=2*p; est.zinc+=3*p; est.vitB12+=2*p; est.sodium+=200*p;
      if(tags.includes('omega3')) est.vitD+=5*p;
    }
    if(tags.includes('whole_grain')){
      est.iron+=1.5*p; est.zinc+=1*p; est.potassium+=150*p;
    }
    if(tags.includes('high_fat')){
      est.saturatedFat+=8*p; est.sodium+=400*p;
    }
    if(tags.includes('high_sugar')){
      est.addedSugar+=15*p;
    }
    if(tags.includes('plant_protein')){
      est.calcium+=100*p; est.iron+=2*p;
    }
    if(f.name.includes('菠菜')||f.name.includes('西兰花')){
      est.vitA+=120*p; est.vitC+=40*p; est.calcium+=80*p;
    }
    if(f.name.includes('牛奶')||f.name.includes('酸奶')){
      est.calcium+=300*p; est.vitD+=3*p;
    }
    if(f.name.includes('鸡蛋')){
      est.vitD+=1.5*p; est.vitB12+=1*p; est.iron+=1*p;
    }
    if(f.name.includes('虾')||f.name.includes('鱼')){
      est.zinc+=2*p; est.vitD+=4*p;
    }
    // Estimate sodium and saturated fat from nutrition data
    est.sodium+=f.fat*15*p; // rough: fatty foods have more sodium
    est.saturatedFat+=f.fat*0.4*p;
    est.addedSugar+=f.carbs*0.05*p;
  });
  // Round values
  for(var k in est){est[k]=Math.round(est[k]*10)/10}
  return est;
}

function getMicronutrientTargets(m){
  return {
    vitA: m.gender==='male'?800:700, vitC:100, vitD:15, vitB12:2.4,
    calcium: m.age>=60?1200:800, iron: m.gender==='female'?18:12,
    zinc: m.gender==='male'?12:9, sodium: 2000,
    potassium: m.age>=60?3500:3000, saturatedFat: m.gender==='male'?25:20,
    addedSugar: 25
  };
}

function renderNutrientDetail(m){
  var td = getTodayData(m.id);
  var est = estimateMicronutrients(td.meals, m);
  var targets = getMicronutrientTargets(m);
  var items = [
    {label:'维生素A',val:est.vitA,target:targets.vitA,unit:'μgRE',icon:'👁️'},
    {label:'维生素C',val:est.vitC,target:targets.vitC,unit:'mg',icon:'🍋'},
    {label:'维生素D',val:est.vitD,target:targets.vitD,unit:'μg',icon:'☀️'},
    {label:'维生素B12',val:est.vitB12,target:targets.vitB12,unit:'μg',icon:'💊'},
    {label:'钙',val:est.calcium,target:targets.calcium,unit:'mg',icon:'🦴'},
    {label:'铁',val:est.iron,target:targets.iron,unit:'mg',icon:'🩸'},
    {label:'锌',val:est.zinc,target:targets.zinc,unit:'mg',icon:'🛡️'},
    {label:'钾',val:est.potassium,target:targets.potassium,unit:'mg',icon:'🍌'},
    {label:'钠',val:est.sodium,target:targets.sodium,unit:'mg',icon:'🧂',lowerIsBetter:true},
    {label:'饱和脂肪',val:est.saturatedFat,target:targets.saturatedFat,unit:'g',icon:'🧈',lowerIsBetter:true},
    {label:'添加糖',val:est.addedSugar,target:targets.addedSugar,unit:'g',icon:'🍬',lowerIsBetter:true}
  ];
  return items.map(function(item){
    var pct = item.target>0?Math.min(100,Math.round(item.val/item.target*100)):0;
    var color = item.lowerIsBetter?(pct>100?'var(--rating-red)':pct>80?'var(--rating-yellow)':'var(--rating-green)'):(pct>=80?'var(--rating-green)':pct>=50?'var(--rating-yellow)':'var(--rating-red)');
    return '<div class="nutrient-detail-row"><span>'+item.icon+'</span><span style="flex:1;">'+item.label+'</span><span style="font-weight:600;">'+item.val+'</span><span style="color:var(--text-muted);font-size:var(--font-xs);">/'+item.target+item.unit+'</span><div class="nutrient-detail-bar"><div class="nutrient-detail-fill" style="width:'+pct+'%;background:'+color+';"></div></div></div>';
  }).join('');
}

// ═══════════════════════════════════════════
//  SECTION 0H: Score Breakdown Detail
// ═══════════════════════════════════════════
function calcScoreBreakdown(){
  var m = getCurrentMember(); if(!m) return [];
  var macros = calcMacros(m), n = getCurrentNutrients();
  var td = getTodayData(m.id), waterPct = Math.min(100,(td.water||0)/(m.waterTarget||2000)*100);
  var calPct = macros.cal>0?Math.round(n.cal/macros.cal*100):0;
  var proteinPct = macros.protein>0?Math.round(n.protein/macros.protein*100):0;
  var fiberPct = Math.round(n.fiber/25*100);
  var fatPct = macros.fat>0?Math.round(n.fat/macros.fat*100):0;

  function subScore(pct, optimalMin, optimalMax, icon, label, lowerIsBetter){
    var sc = 10;
    if(pct===0){sc=lowerIsBetter?10:0;}
    else if(lowerIsBetter){if(pct<=optimalMax)sc=10;else if(pct<=optimalMax*1.3)sc=7;else if(pct<=optimalMax*1.5)sc=4;else sc=2;}
    else if(pct>=optimalMin&&pct<=optimalMax) sc=10;
    else if(pct>=optimalMin*0.7&&pct<=optimalMax*1.3) sc=7;
    else if(pct>=optimalMin*0.5&&pct<=optimalMax*1.5) sc=4;
    else sc=2;
    var color = sc>=8?'var(--rating-green)':sc>=5?'var(--rating-yellow)':'var(--rating-red)';
    return {icon:icon,label:label,pct:Math.min(100,pct),score:sc,color:color};
  }
  return [
    subScore(calPct,60,110,'🔥','热量达标'),
    subScore(proteinPct,70,150,'🥩','蛋白质'),
    subScore(n.cal>0?Math.round(n.fiber/25*100):0,80,200,'🌾','膳食纤维'),
    subScore(fatPct,0,100,'🧈','脂肪控制',true),
    subScore(waterPct,70,200,'💧','饮水充足')
  ];
}

function renderScoreBreakdown(){
  var items = calcScoreBreakdown();
  return '<div class="score-breakdown">'+items.map(function(item){
    return '<div class="score-sub-row"><span class="score-sub-icon">'+item.icon+'</span><span class="score-sub-label">'+item.label+'</span><div class="score-sub-bar"><div class="score-sub-fill" style="width:'+item.pct+'%;background:'+item.color+';"></div></div><span style="width:22px;text-align:right;font-weight:700;color:'+item.color+';font-size:var(--font-xs);">'+item.score+'</span></div>';
  }).join('')+'</div>';
}

// ═══════════════════════════════════════════
//  SECTION 13B: Voice Input (Web Speech API)
// ═══════════════════════════════════════════
function startVoiceInput(callback){
  var SpeechRecognition = window.SpeechRecognition||window.webkitSpeechRecognition;
  if(!SpeechRecognition){
    showToast('⚠️ 当前环境不支持语音识别，请使用文字输入');
    showVoiceTextFallback(callback);
    return;
  }
  var recognition = new SpeechRecognition();
  recognition.lang = 'zh-CN';
  recognition.interimResults = false;
  recognition.maxAlternatives = 1;
  showToast('🎤 正在聆听...');
  recognition.onresult = function(event){
    var text = event.results[0][0].transcript;
    showToast('✅ 识别完成: '+text);
    if(callback) callback(text);
  };
  recognition.onerror = function(event){
    var msg = event.error==='not-allowed'?'麦克风权限被拒绝，请使用文字输入':event.error==='network'?'语音服务网络不可用，请使用文字输入':'语音识别失败('+event.error+')，请使用文字输入';
    showToast('❌ '+msg);
    showVoiceTextFallback(callback);
  };
  recognition.onend = function(){};
  try{recognition.start()}catch(e){showToast('⚠️ 语音启动失败，请使用文字输入');showVoiceTextFallback(callback)}
}
function showVoiceTextFallback(callback){
  var html='<h3>🎤 语音转文字</h3><p style="font-size:var(--font-sm);color:var(--text-secondary);margin-bottom:8px;">语音不可用，请输入您吃了什么：</p><textarea id="voiceTextInput" placeholder="例如：吃了一碗米饭、一份炒青菜、一个鸡蛋" style="width:100%;height:80px;padding:12px;border-radius:12px;border:1.5px solid var(--border);font-size:var(--font-sm);font-family:inherit;resize:vertical;"></textarea><button class="btn btn-primary btn-block" id="submitVoiceText" style="margin-top:8px;">✅ 提交</button>';
  var modal=showModal(html);
  document.getElementById('submitVoiceText').onclick=function(){
    var text=document.getElementById('voiceTextInput').value.trim();
    if(!text){showToast('请先输入内容');return}
    modal.remove();
    if(callback) callback(text);
  };
}

function parseVoiceMeal(text, callback){
  // Try to parse natural language like "吃了半碗米饭 一份炒青菜"
  var foods=[];
  var allFoods = getAllFoods();
  allFoods.forEach(function(f){
    if(text.includes(f.name.replace(/[0-9]+g$/,''))) foods.push({...f,portion:1});
  });
  if(foods.length>0){
    callback(foods);
  } else {
    showToast('🔍 未识别到具体食物，请尝试说食物名称');
  }
}

// ═══════════════════════════════════════════
//  SECTION 21B: Leftover / Fridge Recipe
// ═══════════════════════════════════════════
function showLeftoverRecipeModal(){
  var allFoods = getAllFoods();
  var html = '<h3>🧑‍🍳 冰箱剩菜食谱</h3><p style="font-size:var(--font-sm);color:var(--text-secondary);margin-bottom:8px;">选择你现有的食材（可多选）：</p>';
  html += '<div class="apple-input-group"><span class="input-icon">🔍</span><input id="leftoverSearch" placeholder="搜索食材..." autocomplete="off"></div>';
  html += '<div class="leftover-tags" id="leftoverSelectedTags" style="min-height:28px;"></div>';
  html += '<div class="leftover-scroll-wrap" style="max-height:180px;overflow-y:auto;border:1px solid var(--border);border-radius:var(--radius-md);padding:4px;margin-bottom:8px;"><div class="food-select-grid" id="leftoverGrid" style="max-height:none;">'+allFoods.slice(0,40).map(function(f){return '<button class="food-glass-btn food-glass-sm" data-name="'+escapeHtml(f.name)+'">'+escapeHtml(f.name)+'<span class="cal-badge">'+f.cal+'cal</span></button>'}).join('')+'</div></div>';
  html += '<button class="btn btn-primary btn-block" id="genRecipeBtn" style="margin-bottom:8px;">🤖 生成食谱</button>';
  html += '<div id="leftoverResult" style="margin-top:8px;min-height:40px;"></div>';
  var modal = showModal(html);
  var selected = [];

  function updateSelectedTags(){
    var container = document.getElementById('leftoverSelectedTags');
    container.innerHTML = selected.map(function(s,i){return '<span class="leftover-tag" data-idx="'+i+'">'+escapeHtml(s.name)+'</span>'}).join('');
    container.querySelectorAll('.leftover-tag').forEach(function(tag){tag.onclick=function(){var idx=parseInt(tag.dataset.idx);selected.splice(idx,1);updateSelectedTags()}});
  }

  document.getElementById('leftoverSearch').addEventListener('input',function(){
    var q = this.value.toLowerCase();
    document.querySelectorAll('#leftoverGrid .food-glass-btn').forEach(function(btn){
      btn.style.display = btn.dataset.name.toLowerCase().includes(q)?'':'none';
    });
  });

  document.querySelectorAll('#leftoverGrid .food-glass-btn').forEach(function(btn){
    btn.onclick=function(){
      var name = btn.dataset.name;
      var food = allFoods.find(function(f){return f.name===name});
      if(!food) return;
      var idx = selected.findIndex(function(s){return s.name===name});
      if(idx>=0){selected.splice(idx,1);btn.classList.remove('selected')}
      else{selected.push(food);btn.classList.add('selected')}
      updateSelectedTags();
    };
  });

  document.getElementById('genRecipeBtn').onclick=function(){
    if(selected.length===0){showToast('请选择至少一种食材');return}
    generateLeftoverRecipe(selected, modal);
  };
}

function generateLeftoverRecipe(ingredients, modal){
  var resultArea = document.getElementById('leftoverResult');
  resultArea.innerHTML = '<div style="text-align:center;padding:12px;"><span class="ai-spinner" style="border-top-color:var(--green);"></span><p style="font-size:var(--font-sm);color:var(--text-secondary);margin-top:8px;">生成食谱中...</p></div>';

  // Build local recipe rules
  var recipeName = '';
  var steps = [];
  var hasProtein = ingredients.some(function(f){return f.protein>=10});
  var hasVeg = ingredients.some(function(f){return (f.tags||[]).includes('vegetable')});
  var hasCarb = ingredients.some(function(f){return f.carbs>=20});
  var names = ingredients.map(function(f){return f.name});

  if(hasProtein&&hasVeg){
    recipeName = '家常小炒';
    steps = ['将食材清洗切好','热锅少油，先炒蛋白质类食材','加入蔬菜翻炒至熟','调味即可出锅'];
  } else if(hasCarb&&hasVeg){
    recipeName = '蔬菜主食';
    steps = ['将主食加热','蔬菜快炒或焯水','搭配食用'];
  } else if(hasProtein){
    recipeName = '快手蛋白餐';
    steps = ['将蛋白质食材简单调味','煎/蒸/煮至熟透','搭配蘸料食用'];
  } else {
    recipeName = '混合沙拉';
    steps = ['将所有食材清洗处理','加入调味汁拌匀','搭配主食食用'];
  }

  var totalCal = ingredients.reduce(function(a,b){return a+b.cal},0);

  // Try AI if configured
  if(aiConfig.enabled&&aiConfig.apiKey){
    var m = getCurrentMember();
    var prompt = '你是专业厨师。用户有以下食材：'+names.join('、')+'。请推荐一道简单健康的菜，用JSON回复（不要markdown）：{"name":"菜名","steps":["步骤1","步骤2","步骤3"],"tip":"小贴士"}';
    callAI([{role:'user',content:prompt}],0.8).then(function(content){
      try{
        var ai = JSON.parse(content.replace(/```json|```/g,'').trim());
        resultArea.innerHTML = '<div class="card" style="margin-top:8px;"><div class="card-title">🍳 '+escapeHtml(ai.name||recipeName)+'</div><p style="font-size:var(--font-sm);color:var(--text-secondary);">总热量约 '+totalCal+' 卡路里</p><div style="margin-top:8px;">'+(ai.steps||steps).map(function(s,i){return '<p style="font-size:var(--font-sm);padding:2px 0;">'+(i+1)+'. '+escapeHtml(s)+'</p>'}).join('')+'</div>'+(ai.tip?'<p style="font-size:var(--font-xs);color:var(--text-muted);margin-top:6px;">💡 '+escapeHtml(ai.tip)+'</p>':'')+'</div>';
      }catch(e){
        showLocalRecipe();
      }
    }).catch(function(){showLocalRecipe()});
  } else {
    showLocalRecipe();
  }

  function showLocalRecipe(){
    resultArea.innerHTML = '<div class="card" style="margin-top:8px;"><div class="card-title">🍳 '+escapeHtml(recipeName)+'</div><p style="font-size:var(--font-sm);color:var(--text-secondary);">总热量约 '+totalCal+' 卡路里 | 食材: '+names.join('、')+'</p><div style="margin-top:8px;">'+steps.map(function(s,i){return '<p style="font-size:var(--font-sm);padding:2px 0;">'+(i+1)+'. '+escapeHtml(s)+'</p>'}).join('')+'</div><p style="font-size:var(--font-xs);color:var(--text-muted);margin-top:6px;">💡 配置AI可获取更精准的食谱建议</p></div>';
  }
}

// ═══════════════════════════════════════════
//  SECTION 25B: AI Dietary Diary
// ═══════════════════════════════════════════
function showAIDietaryDiary(){
  var m = getCurrentMember(); if(!m) return;
  var td = getTodayData(m.id);
  if(td.meals.length===0){showToast('暂无今日饮食记录');return}

  var modal = showModal('<h3>📖 AI 饮食日记</h3><div style="text-align:center;padding:20px;"><span class="ai-spinner" style="border-top-color:var(--green);"></span><p style="font-size:var(--font-sm);color:var(--text-secondary);margin-top:8px;">正在生成你的饮食日记...</p></div>');

  function showLocalDiary(){
    var n = getCurrentNutrients(), macros = calcMacros(m);
    var score = computeScore(m), ri = getRatingInfo(score);
    var seasonal = getSeasonalBoost();
    var diaryText = '亲爱的'+m.name+'，今天';
    if(td.meals.length===0) diaryText += '还没有记录饮食。别忘了好好吃饭哦！';
    else{
      diaryText += '你总共摄入了'+Math.round(n.cal)+'千卡热量，';
      if(n.cal>=macros.cal*0.9&&n.cal<=macros.cal*1.1) diaryText += '热量控制得刚刚好，';
      else if(n.cal>macros.cal*1.1) diaryText += '热量稍微超标了，明天注意控制分量哦，';
      else diaryText += '热量摄入偏少，记得按时吃三餐，';
      diaryText += '蛋白质摄入'+Math.round(n.protein)+'克。';
      var waterVal = td.water||0;
      if(waterVal>=(m.waterTarget||2000)*0.8) diaryText += '今天喝水很充足，继续保持！';
      else diaryText += '今天喝水量还不太够，记得多喝水。';
      diaryText += ' '+seasonal.emoji+' 现在是'+seasonal.label+'时节，'+seasonal.tip+'。';
      diaryText += ' 今日评分：'+score+'分（'+ri.label+'）。';
    }
    diaryText += ' 明天也要好好照顾自己！💚';
    var overlay = modal.querySelector('.modal-overlay');
    overlay.querySelector('.modal').innerHTML = '<h3>📖 AI 饮食日记</h3><div class="diary-card"><div class="diary-text">'+escapeHtml(diaryText)+'</div></div><button id="diaryCloseBtn" class="btn btn-outline btn-sm btn-block" style="margin-top:12px;">关闭</button>';
    overlay.querySelector('#diaryCloseBtn').onclick=function(){overlay.remove()};
  }

  if(aiConfig.enabled&&aiConfig.apiKey){
    var n = getCurrentNutrients(), td2 = getTodayData(m.id);
    var mealsDesc = td2.meals.map(function(ml){return ml.type+'('+ml.time+'):'+ml.foods.map(function(f){return f.name}).join('、')}).join('; ')||'暂无记录';
    var profile = buildMemberProfile(m);
    var prompt = '你是温馨体贴的营养师朋友。请用第一人称（"你"）写一段约150字的饮食日记，像朋友聊天一样总结今天的饮食情况。\n'+profile+'\n今日饮食：'+mealsDesc+'\n实际摄入：热量'+n.cal+'kcal 蛋白质'+n.protein+'g 脂肪'+n.fat+'g 碳水'+n.carbs+'g 纤维'+n.fiber+'g\n请纯文本回复，不要JSON格式。';
    callAI([{role:'user',content:prompt}],0.9).then(function(content){
      var overlay = modal.querySelector('.modal-overlay');
      overlay.querySelector('.modal').innerHTML = '<h3>📖 AI 饮食日记</h3><div class="diary-card"><div class="diary-text">'+escapeHtml(content)+'</div></div><button id="diaryCloseBtn" class="btn btn-outline btn-sm btn-block" style="margin-top:12px;">关闭</button>';
      overlay.querySelector('#diaryCloseBtn').onclick=function(){overlay.remove()};
    }).catch(function(){showLocalDiary()});
  } else {
    setTimeout(showLocalDiary, 600);
  }
}

// ═══════════════════════════════════════════
//  SECTION 28B: Family Monthly Nutrition Report
// ═══════════════════════════════════════════
function showFamilyMonthlyReport(){
  var members = appData.family.members;
  if(members.length===0){showToast('暂无家庭成员数据');return}
  var now = new Date();
  var monthStart = new Date(now.getFullYear(),now.getMonth(),1).toISOString().slice(0,10);
  var today = todayStr();

  var memberStats = members.map(function(m){
    var scores=[], days=0, totalCal=0, totalProtein=0, totalWater=0;
    var his = appData.historyByMember[m.id]||{};
    for(var date in his){
      if(date>=monthStart&&date<=today){
        scores.push(his[date]);
        days++;
        var dayData = appData.mealsByMember[m.id]&&appData.mealsByMember[m.id][date];
        if(dayData){
          dayData.meals.forEach(function(ml){
            ml.foods.forEach(function(f){var p=f.portion||1;totalCal+=f.cal*p;totalProtein+=f.protein*p});
          });
          totalWater += dayData.water||0;
        }
      }
    }
    var avgScore = scores.length?Math.round(scores.reduce(function(a,b){return a+b},0)/scores.length):0;
    return {member:m,avgScore:avgScore,days:days,totalCal:Math.round(totalCal),totalProtein:Math.round(totalProtein),totalWater:Math.round(totalWater),scores:scores};
  });

  var html = '<h3>📊 家庭月度营养报告</h3><p style="font-size:var(--font-sm);color:var(--text-secondary);margin-bottom:12px;">'+monthStart+' ~ '+today+'</p>';
  html += '<div class="report-summary-grid">';
  var totalDays = memberStats.reduce(function(a,b){return a+b.days},0);
  var avgFamilyScore = memberStats.length?Math.round(memberStats.reduce(function(a,b){return a+b.avgScore},0)/memberStats.length):0;
  html += '<div class="report-summary-item"><div class="rs-val">'+memberStats.length+'</div><div class="rs-label">家庭成员数</div></div>';
  html += '<div class="report-summary-item"><div class="rs-val">'+avgFamilyScore+'</div><div class="rs-label">全家月均评分</div></div>';
  html += '<div class="report-summary-item"><div class="rs-val">'+totalDays+'</div><div class="rs-label">总记录天数</div></div>';
  html += '<div class="report-summary-item"><div class="rs-val">'+memberStats.reduce(function(a,b){return a+b.totalWater},0)+'ml</div><div class="rs-label">月总饮水</div></div>';
  html += '</div>';

  html += '<div class="apple-section-title">成员详情</div>';
  memberStats.forEach(function(stat){
    var ri = getRatingInfo(stat.avgScore);
    html += '<div style="padding:10px 0;border-bottom:1px solid var(--border);"><div style="display:flex;justify-content:space-between;align-items:center;"><span style="font-weight:600;">'+escapeHtml(stat.member.avatar||'👤')+' '+escapeHtml(stat.member.name)+'</span><span class="rating-badge '+ri.grade+'">'+ri.emoji+' '+stat.avgScore+'分</span></div><div style="font-size:var(--font-xs);color:var(--text-secondary);margin-top:4px;">记录'+stat.days+'天 | 摄入'+stat.totalCal+'卡路里 | 蛋白'+stat.totalProtein+'g | 饮水'+stat.totalWater+'ml</div></div>';
  });

  html += '<button class="btn btn-outline btn-sm btn-block" id="closeReportBtn" style="margin-top:12px;">关闭</button>';
  var modal = showModal(html);
  modal.querySelector('#closeReportBtn').onclick=function(){modal.remove()};
}

// ═══════════════════════════════════════════
//  SECTION 30B: Seasonal Food Recommendations
// ═══════════════════════════════════════════
function getSeasonalFoods(){
  var m = new Date().getMonth()+1;
  var seasonalFoods = {
    spring: {emoji:'🌸',label:'春季当季',foods:['菠菜','春笋','荠菜','韭菜','草莓','樱桃','豌豆','芦笋']},
    summer: {emoji:'☀️',label:'夏季当季',foods:['西瓜','苦瓜','冬瓜','绿豆','黄瓜','番茄','桃子','莲子']},
    autumn: {emoji:'🍂',label:'秋季当季',foods:['梨','银耳','山药','南瓜','百合','莲藕','板栗','柚子']},
    winter: {emoji:'❄️',label:'冬季当季',foods:['萝卜','羊肉','白菜','红枣','枸杞','核桃','红薯','橙子']}
  };
  if(m>=3&&m<=5)return seasonalFoods.spring;
  if(m>=6&&m<=8)return seasonalFoods.summer;
  if(m>=9&&m<=11)return seasonalFoods.autumn;
  return seasonalFoods.winter;
}

function renderSeasonalSection(){
  var seasonal = getSeasonalFoods();
  var allFoods = getAllFoods();
  var matchingFoods = seasonal.foods.filter(function(name){
    return allFoods.some(function(f){return f.name.includes(name)});
  });
  if(!matchingFoods.length) matchingFoods = seasonal.foods.slice(0,6);
  var boost = getSeasonalBoost();
  return '<div class="card"><div class="seasonal-hero"><span class="season-icon">'+seasonal.emoji+'</span><div style="font-weight:700;font-size:var(--font-lg);">'+boost.label+'·'+seasonal.label+'</div><div class="season-tip">'+boost.tip+'</div></div><div class="apple-section-title">当季推荐食材</div><div class="seasonal-food-scroll">'+matchingFoods.map(function(f){return '<span class="food-chip">'+escapeHtml(f)+'</span>'}).join('')+'</div></div>';
}

// ═══════════════════════════════════════════
//  SECTION 30C: Enhanced Shopping List (persistent check)
// ═══════════════════════════════════════════
var shoppingState = {};
function loadShoppingState(){
  try{shoppingState=JSON.parse(localStorage.getItem('nutriguard_shopping')||'{}')}catch(e){shoppingState={}}
}
function saveShoppingState(){localStorage.setItem('nutriguard_shopping',JSON.stringify(shoppingState))}

function showEnhancedShoppingListModal(plan){
  loadShoppingState();
  var items = generateShoppingList(plan);
  if(items.length===0){showToast('暂无菜谱可生成购物清单');return}
  var html = '<h3>🛒 购物清单</h3>';
  items.forEach(function(entry){
    var cat = entry[0], foods = entry[1];
    html += '<div class="shopping-category"><div class="shopping-category-title">'+escapeHtml(cat)+'</div>';
    foods.forEach(function(f){
      var key = f.replace(/[^a-zA-Z一-龥]/g,'');
      var checked = shoppingState[key]?' checked':'';
      html += '<div class="shopping-item"><input type="checkbox" class="shop-check" data-key="'+escapeHtml(key)+'" data-food="'+escapeHtml(f)+'"'+checked+'><span class="'+(shoppingState[key]?'shopping-checked':'')+'" id="shopLabel_'+escapeHtml(key)+'">'+escapeHtml(f)+'</span></div>';
    });
    html += '</div>';
  });
  html += '<div class="shopping-actions"><button class="btn btn-outline btn-sm" id="copyShopBtn">📋 复制</button><button class="btn btn-outline btn-sm" id="clearShopBtn">🔄 重置</button><button class="btn btn-outline btn-sm" id="exportShopBtn">📤 导出</button></div>';
  var modal = showModal(html);

  modal.querySelectorAll('.shop-check').forEach(function(cb){
    cb.onchange=function(){
      var key = cb.dataset.key, food = cb.dataset.food;
      shoppingState[key] = cb.checked;
      saveShoppingState();
      var label = document.getElementById('shopLabel_'+key);
      if(label) label.classList.toggle('shopping-checked',cb.checked);
    };
  });

  modal.querySelector('#copyShopBtn').onclick=function(){
    var text = '';
    items.forEach(function(entry){
      var cat=entry[0],foods=entry[1];
      text += cat+'\n';
      foods.forEach(function(f){
        var key = f.replace(/[^a-zA-Z一-龥]/g,'');
        text += (shoppingState[key]?'✅ ':'□ ')+f+'\n';
      });
      text += '\n';
    });
    navigator.clipboard.writeText(text).then(function(){showToast('✅ 清单已复制')});
  };

  modal.querySelector('#clearShopBtn').onclick=function(){
    shoppingState = {};
    saveShoppingState();
    modal.remove();
    showEnhancedShoppingListModal(plan);
  };

  modal.querySelector('#exportShopBtn').onclick=function(){
    var lines = ['NutriGuard 购物清单 - '+todayStr(),''];
    items.forEach(function(entry){
      lines.push(entry[0]);
      entry[1].forEach(function(f){
        var key = f.replace(/[^a-zA-Z一-龥]/g,'');
        lines.push((shoppingState[key]?'[✓] ':'[ ] ')+f);
      });
      lines.push('');
    });
    var blob = new Blob([lines.join('\n')],{type:'text/plain'});
    var url = URL.createObjectURL(blob);
    var a = document.createElement('a');
    a.href=url;a.download='nutriguard-shopping-'+todayStr()+'.txt';
    a.click();URL.revokeObjectURL(url);
    showToast('📤 清单已导出');
  };
}

// ═══════════════════════════════════════════
//  SECTION 34B: Recipe Browser
// ═══════════════════════════════════════════
function showRecipeBrowser(){
  var m=getCurrentMember();var conds=(m&&m.chronicConditions||[]).filter(function(c){return c!=='无'});
  var allRegions=['全部','川菜','粤菜','鲁菜','苏菜','湘菜','闽菜','浙菜','徽菜','东北菜','西北菜','云南菜','贵州菜','台菜'];
  var regionColors={'川菜':'#e74c3c','粤菜':'#2b8a5c','鲁菜':'#e65100','苏菜':'#1976d2','湘菜':'#ff9800','闽菜':'#00897b','浙菜':'#4caf50','徽菜':'#795548','东北菜':'#5c6bc0','西北菜':'#8d6e63','云南菜':'#009688','贵州菜':'#e91e63','台菜':'#2196f3'};
  function renderRecipes(region){
    var recipes=region==='全部'?REGIONAL_RECIPES:REGIONAL_RECIPES.filter(function(r){return r.region===region});
    // Filter incompatible foods for member's conditions
    if(conds.length>0&&m){
      recipes=recipes.filter(function(r){
        return !r.ingredients.some(function(ing){
          if(conds.indexOf('gout')>=0){var ext=FOOD_EXTENDED[ing];if(ext&&ext.purineLevel==='high')return true}
          if(conds.indexOf('hypertension')>=0||conds.indexOf('高血压')>=0){if(ing.includes('酱油')||ing.includes('蚝油')||ing.includes('豆瓣')||ing.includes('辣椒油'))return false}
          return false;
        });
      });
    }
    var html=recipes.map(function(r){
      var rc=regionColors[r.region]||'var(--text-secondary)';
      return '<div class="recipe-card"><div class="recipe-header"><span class="recipe-emoji">'+r.emoji+'</span><span class="recipe-name">'+escapeHtml(r.name)+'</span><span class="recipe-region" style="color:'+rc+'">'+r.region+'</span></div><div class="recipe-stats"><span>🔥 '+r.cal+'卡路里</span><span>🥩 '+r.protein+'g</span><span>🧈 '+r.fat+'g</span><span>🍚 '+r.carbs+'g</span><span>🍳 '+r.cooking+'</span></div><div class="recipe-ingredients">'+r.ingredients.map(function(i){return'<span class="recipe-ingredient">'+escapeHtml(i)+'</span>'}).join('')+'</div><div class="recipe-steps">📝 '+escapeHtml(r.steps)+'</div><button class="btn btn-outline btn-sm btn-block btn-add-recipe" data-name="'+escapeHtml(r.name)+'" data-cal="'+r.cal+'" data-protein="'+r.protein+'" data-fat="'+r.fat+'" data-carbs="'+r.carbs+'">➕ 添加到今日饮食</button></div>';
    }).join('');
    if(!html)html='<div class="empty-state"><div class="empty-icon">🍳</div><p>该地区无匹配食谱</p></div>';
    document.getElementById('recipeGrid').innerHTML=html;
    document.querySelectorAll('.btn-add-recipe').forEach(function(b){b.onclick=function(){
      var food={name:b.dataset.name,cal:parseFloat(b.dataset.cal),protein:parseFloat(b.dataset.protein),fat:parseFloat(b.dataset.fat),carbs:parseFloat(b.dataset.carbs),fiber:2,portion:1};
      addMeal('午餐',[food]);showToast('✅ 已添加：'+b.dataset.name);
    }});
  }
  var html='<h3>🍳 中国地方食谱</h3><p style="font-size:var(--font-xs);color:var(--text-secondary);margin-bottom:12px;">收录川粤鲁苏湘闽浙徽及东北西北云贵台特色菜</p><div class="recipe-region-tabs" id="recipeRegionTabs">'+allRegions.map(function(r,i){return'<button class="recipe-region-tab'+(i===0?' active':'')+'" data-region="'+r+'">'+r+'</button>'}).join('')+'</div><div class="recipe-browser" id="recipeGrid"></div>';
  var modal=showModal(html);
  renderRecipes('全部');
  document.querySelectorAll('.recipe-region-tab').forEach(function(t){t.onclick=function(){
    document.querySelectorAll('.recipe-region-tab').forEach(function(x){x.classList.remove('active')});
    t.classList.add('active');renderRecipes(t.dataset.region);
  }});
}

// ═══════════════════════════════════════════
//  SECTION 34C: TCM Constitution Quiz
// ═══════════════════════════════════════════
function showTCMQuiz(){
  var questions=[
    {q:'你容易感到疲劳乏力吗？',opts:['从不','偶尔','经常','总是'],scores:{yang_deficient:1,qi_deficient:1}},
    {q:'你怕冷还是怕热？',opts:['很怕冷','有点怕冷','正常','有点怕热','很怕热'],scores:{yang_deficient:2,qi_deficient:1,yin_deficient:1}},
    {q:'你的皮肤和头发容易出油吗？',opts:['从不','偶尔','经常','很严重'],scores:{damp_heat:2,phlegm_damp:1}},
    {q:'你容易口干舌燥吗？',opts:['从不','偶尔','经常','总是'],scores:{yin_deficient:2,blood_stasis:1}},
    {q:'你情绪容易低落或焦虑吗？',opts:['从不','偶尔','经常','总是'],scores:{qi_stagnation:3}},
    {q:'你容易过敏吗（花粉/食物/药物）？',opts:['从不','偶尔','经常','严重'],scores:{allergic:2}},
    {q:'你的体型属于？',opts:['偏瘦','匀称','偏胖','肥胖'],scores:{qi_deficient:1,phlegm_damp:2}},
    {q:'你容易上火长痘吗？',opts:['从不','偶尔','经常','反复发作'],scores:{damp_heat:2,yin_deficient:1}},
    {q:'你面色偏暗或有色斑吗？',opts:['没有','轻微','明显','严重'],scores:{blood_stasis:2,qi_stagnation:1}}
  ];
  var answers=new Array(9).fill(0);
  var currentQ=0;
  function renderQ(){
    var q=questions[currentQ];
    var html='<div class="tcm-quiz"><h4 style="margin-bottom:12px;">🏯 中医体质测评 ('+(currentQ+1)+'/'+questions.length+')</h4><div class="tcm-quiz-q"><div class="q-title">'+q.q+'</div><div class="q-options">'+q.opts.map(function(o,i){return'<button class="q-opt'+(answers[currentQ]===i?' selected':'')+'" data-idx="'+i+'">'+o+'</button>'}).join('')+'</div></div><div style="display:flex;gap:8px;margin-top:12px;">'+(currentQ>0?'<button class="btn btn-outline btn-sm" id="tcmPrevBtn">← 上一题</button>':'')+'<button class="btn btn-primary btn-sm" id="tcmNextBtn" style="flex:1;">'+(currentQ<questions.length-1?'下一题 →':'查看结果 🎯')+'</button></div></div>';
    document.getElementById('tcmQuizContent').innerHTML=html;
    document.querySelectorAll('.q-opt').forEach(function(o){o.onclick=function(){
      answers[currentQ]=parseInt(o.dataset.idx);
      document.querySelectorAll('.q-opt').forEach(function(x){x.classList.remove('selected')});
      o.classList.add('selected');
    }});
    document.getElementById('tcmPrevBtn')&&(document.getElementById('tcmPrevBtn').onclick=function(){currentQ--;renderQ()});
    document.getElementById('tcmNextBtn').onclick=function(){
      if(currentQ<questions.length-1){currentQ++;renderQ()}else{showTCMResult()}
    };
    // Select first option by default
    if(answers[currentQ]===0&&!document.querySelector('.q-opt.selected')){document.querySelector('.q-opt').classList.add('selected')}
  }
  function showTCMResult(){
    var scores={neutral:5};
    questions.forEach(function(q,i){
      Object.keys(q.scores).forEach(function(k){scores[k]=(scores[k]||0)+q.scores[k]*(answers[i]+1)});
    });
    var sorted=Object.keys(scores).sort(function(a,b){return scores[b]-scores[a]});
    var top=sorted[0];var second=sorted[1];
    var tc=TCM_CONSTITUTIONS[top]||TCM_CONSTITUTIONS.neutral;
    var tcs=TCM_CONSTITUTIONS[second]||TCM_CONSTITUTIONS.neutral;
    var html='<h4 style="margin-bottom:12px;">🏯 体质测评结果</h4><div class="tcm-constitution-card"><span class="tcm-icon">'+tc.icon+'</span><div class="tcm-body"><div class="tcm-name">'+tc.name+'</div><div class="tcm-desc">'+tc.desc+'</div></div></div>'+(second&&scores[second]>scores[top]*0.7?'<div class="tcm-constitution-card"><span class="tcm-icon">'+tcs.icon+'</span><div class="tcm-body"><div class="tcm-name">'+tcs.name+'倾向</div><div class="tcm-desc">'+tcs.desc+'</div></div></div>':'')+'<div style="margin-top:12px;"><p style="font-weight:var(--font-weight-semibold);font-size:var(--font-sm);">✅ 推荐食物</p><div style="display:flex;flex-wrap:wrap;gap:4px;margin-top:4px;">'+tc.foods.map(function(f){return'<span style="font-size:var(--font-xs);padding:3px 8px;border-radius:10px;background:var(--tag-green-bg);">'+escapeHtml(f)+'</span>'}).join('')+'</div></div>'+(tc.avoid.length>0?'<div style="margin-top:8px;"><p style="font-weight:var(--font-weight-semibold);font-size:var(--font-sm);">⚠️ 避免食性</p><div style="display:flex;flex-wrap:wrap;gap:4px;margin-top:4px;">'+tc.avoid.map(function(a){var labels={寒:'寒性',凉:'凉性',热:'热性',温:'温性'};return'<span style="font-size:var(--font-xs);padding:3px 8px;border-radius:10px;background:var(--tag-red-bg);">'+escapeHtml(labels[a]||a)+'</span>'}).join('')+'</div></div>':'')+'<button class="btn btn-primary btn-sm btn-block" id="tcmApplyBtn" style="margin-top:12px;">💾 应用此体质</button>';
    document.getElementById('tcmQuizContent').innerHTML=html;
    document.getElementById('tcmApplyBtn').onclick=function(){
      var m=getCurrentMember();if(m){m.tcmConstitution=top;saveData();showToast('✅ 体质已保存：'+tc.name)}
      var modal=document.getElementById('modalPlaceholder');if(modal)modal.innerHTML='';
    };
  }
  var modalHtml='<div id="tcmQuizContent"></div>';
  showModal(modalHtml);
  renderQ();
}

// ═══════════════════════════════════════════
//  SECTION 34D: Medical Report Generator
// ═══════════════════════════════════════════
function generateDoctorReport(m){
  var today=new Date();var weekAgo=new Date(Date.now()-6*86400000);
  var dateRange=weekAgo.toLocaleDateString('zh-CN')+' — '+today.toLocaleDateString('zh-CN');
  var his=appData.historyByMember[m.id]||{};
  var entries=Object.entries(his).sort(function(a,b){return b[0].localeCompare(a[0])}).slice(0,7);
  var weekAvg=entries.length?Math.round(entries.reduce(function(a,b){return a+b[1]},0)/entries.length):0;
  var bmi=calcBMI(m);var macros=calcMacros(m);var conds=m.chronicConditions||[];
  var drugWarnings=[];
  if(m.medications&&m.medications.length){
    m.medications.forEach(function(drug){
      var info=DRUG_FOOD_INTERACTIONS[drug];
      if(info){drugWarnings.push({drug:drug,icon:info.icon,advice:info.advice})}
    });
  }
  var lines=[];
  lines.push('═══ 临床营养周报 ═══');
  lines.push('机构：NutriGuard 智食安');
  lines.push('日期：'+dateRange);
  lines.push('患者：'+m.name+' ｜ 年龄：'+m.age+' ｜ 性别：'+(m.gender==='male'?'男':'女'));
  lines.push('BMI：'+bmi+' ｜ 目标：'+m.healthGoal);
  if(conds.length>0&&conds[0]!=='无')lines.push('慢性病：'+conds.join('、'));
  lines.push('');
  lines.push('【周均评分】'+weekAvg+'/100');
  lines.push('【日需量】热量'+macros.cal+'卡路里 蛋白'+macros.protein+'g 脂肪'+macros.fat+'g 碳水'+macros.carbs+'g 纤维'+macros.fiber+'g');
  if(drugWarnings.length){
    lines.push('');
    lines.push('【药物-食物交互警告】');
    drugWarnings.forEach(function(dw){lines.push(dw.icon+' '+dw.drug+'：'+dw.advice)});
  }
  if(conds.indexOf('hypertension')>=0||conds.indexOf('高血压')>=0){lines.push('');lines.push('【控压建议】每日钠摄入<1500mg，警惕隐形盐')}
  if(conds.indexOf('diabetes')>=0||conds.indexOf('糖尿病')>=0){lines.push('');lines.push('【控糖建议】餐后血糖管理，低GI食物优先')}
  lines.push('');
  lines.push('【声明】本报告由AI生成，仅供参考，不构成医疗建议。');
  return lines.join('\n');
}

function showDoctorReportModal(){
  var m=getCurrentMember();if(!m||isFamilyMode()){showToast('请选择成员');return}
  var report=generateDoctorReport(m);
  var html='<h3>🏥 临床营养周报</h3><pre style="font-size:var(--font-xs);line-height:1.6;white-space:pre-wrap;max-height:60vh;overflow-y:auto;background:var(--bg-input);padding:12px;border-radius:var(--radius-md);">'+escapeHtml(report)+'</pre><button class="btn btn-primary btn-block" id="copyReportBtn">📋 复制报告</button><button class="btn btn-outline btn-sm btn-block" id="shareReportBtn" style="margin-top:8px;">📤 分享报告</button>';
  var modal=showModal(html);
  document.getElementById('copyReportBtn').onclick=function(){
    if(navigator.clipboard){navigator.clipboard.writeText(report).then(function(){showToast('✅ 已复制到剪贴板')})}
    else{showToast('请手动复制')}
  };
  document.getElementById('shareReportBtn').onclick=function(){
    if(navigator.share){navigator.share({title:m.name+' 临床营养周报',text:report.slice(0,500)}).catch(function(){})}
    else{showToast('请使用复制功能')}
  };
}

// ═══════════════════════════════════════════
//  SECTION 34E: Supplement Manager
// ═══════════════════════════════════════════
function getSupplements(memberId){
  if(!appData.medical)appData.medical={supplementsByMember:{}};
  if(!appData.medical.supplementsByMember[memberId])appData.medical.supplementsByMember[memberId]=[];
  return appData.medical.supplementsByMember[memberId];
}
function addSupplement(name,dosage,unit,frequency){
  var m=getCurrentMember();if(!m)return;
  var supps=getSupplements(m.id);
  supps.push({id:'s'+Date.now(),name:name,dosage:dosage,unit:unit||'片',frequency:frequency||'每日',addedAt:todayStr(),taken:[]});
  saveData();showToast('💊 已添加：'+name);
}
function toggleSupplementTaken(suppId){
  var m=getCurrentMember();if(!m)return;
  var supps=getSupplements(m.id);
  var s=supps.find(function(x){return x.id===suppId});if(!s)return;
  var today=todayStr();var idx=s.taken.indexOf(today);
  if(idx>=0)s.taken.splice(idx,1);else s.taken.push(today);
  saveData();
}
function getSupplementSchedule(memberId){
  var supps=getSupplements(memberId);var today=todayStr();
  return supps.map(function(s){return{name:s.name,dosage:s.dosage,unit:s.unit,frequency:s.frequency,taken:s.taken.indexOf(today)>=0,id:s.id}});
}
function removeSupplement(suppId){
  var m=getCurrentMember();if(!m)return;
  var supps=getSupplements(m.id);
  var idx=supps.findIndex(function(x){return x.id===suppId});
  if(idx>=0){supps.splice(idx,1);saveData()}
}

// ═══════════════════════════════════════════
//  SECTION 35: Initialization
// ═══════════════════════════════════════════
function init(){
  loadCustomFoods();loadAiConfig();loadSettings();loadData();applyTheme();
  lastCheckedDate=todayStr();

  // Backfill yesterday's score if missing (e.g. app was closed at midnight)
  var yesterday=new Date(Date.now()-86400000).toISOString().slice(0,10);
  appData.family.members.forEach(function(m){
    if(!appData.historyByMember[m.id])appData.historyByMember[m.id]={};
    var ydayData=appData.mealsByMember[m.id]&&appData.mealsByMember[m.id][yesterday];
    if(ydayData&&ydayData.meals&&ydayData.meals.length&&!appData.historyByMember[m.id][yesterday]){
      var n={cal:0,protein:0,fat:0,carbs:0,fiber:0};
      ydayData.meals.forEach(function(ml){
        ml.foods.forEach(function(f){
          var p=f.portion||1;
          n.cal+=f.cal*p;n.protein+=f.protein*p;n.fat+=f.fat*p;n.carbs+=f.carbs*p;n.fiber+=f.fiber*p;
        });
      });
      appData.historyByMember[m.id][yesterday]=calcScoreFromNutrients(n,calcMacros(m),m,ydayData.water||0);
    }
  });
  saveData();

  renderMemberBar();renderAll();updateHeaderMode();
  // Initial entrance animation — add floatUp to the first visible view
  var homeView=$('view-home');
  if(homeView)homeView.classList.add('initial-enter');

  // Update date display every 60s
  function updateDate(){
    $('dateDisplay').innerText=new Date().toLocaleDateString('zh-CN',{month:'long',day:'numeric',weekday:'long'});
  }
  updateDate();
  setInterval(updateDate,60000);

  document.querySelectorAll('.nav-item').forEach(function(b){
    b.onclick=function(){switchView(b.dataset.view);haptic('light')};
  });
  // Global haptic on interactive element clicks
  document.addEventListener('click',function(e){
    var btn=e.target.closest('.btn,.nav-item,.member-chip,.food-glass-btn,.water-btn,.scenario-chip,.fab-menu-btn,.nav-record-fab');
    if(btn)haptic('light');
  },{passive:true});
  setupFAB();setupAIToggle();setupMidnightCheck();setupReminders();setupPullToRefresh();checkChartAvailability();
  var haiBtn=$('headerAiBtn');if(haiBtn){haiBtn.onclick=function(){switchView('ai');haptic('medium')};var aiLongPress;haiBtn.addEventListener('pointerdown',function(e){aiLongPress=setTimeout(function(){appSettings.aiMode=!appSettings.aiMode;haiBtn.classList.toggle('ai-active',appSettings.aiMode);saveSettings();if(currentView==='home')renderAll();updateHeaderAiLabel();showToast(appSettings.aiMode?'🤖 AI智能模式已开启':'AI智能模式已关闭');haptic('medium')},600)});haiBtn.addEventListener('pointerup',function(){clearTimeout(aiLongPress)});haiBtn.addEventListener('pointerleave',function(){clearTimeout(aiLongPress)});if(appSettings.aiMode)haiBtn.classList.add('ai-active');updateHeaderAiLabel()}var helpBtn=$('headerHelpBtn');if(helpBtn)helpBtn.onclick=function(){localStorage.removeItem('ng_tour_v3');localStorage.removeItem('ng_tour_v2');setTimeout(function(){startFeatureTour();},300);haptic('medium');showToast('📖 开始功能引导');};

  // Register PWA service worker for offline support
  if('serviceWorker' in navigator){navigator.serviceWorker.register('sw.js').catch(function(){})}
	  checkOnboarding();
	  setTimeout(function(){checkAndUnlockAchievements()},1000);
  console.log('🥗 NutriGuard 2.5 initialized — Apple-Style · 分龄定制 · 三色评级 · 家庭协同');
	  	  console.log('post-hooks registered');
}
init();
  	window.postRenderHome = function(){
    var homeView = document.getElementById('view-home'); if(!homeView) return;
    // Family mode: rings + cross analysis
    if(isFamilyMode()){
      var ringsHtml=renderFamilyRings();
      if(ringsHtml){
        var ringsDiv=document.createElement('div');ringsDiv.className='card card-elevated stagger-in';
        ringsDiv.innerHTML='<div class="card-title">👨‍👩‍👧‍👦 营养完成度</div>'+ringsHtml;
        var firstCard=homeView.querySelector('.card');if(firstCard&&firstCard.parentNode)firstCard.parentNode.insertBefore(ringsDiv,firstCard.nextSibling);
      }
      var cross=getFamilyCrossAnalysis();
      if(cross&&cross.length>0){
        var crossDiv=document.createElement('div');crossDiv.className='family-cross-card stagger-in';
        crossDiv.innerHTML='<div style="font-weight:var(--font-weight-bold);margin-bottom:6px;">🔍 家庭营养诊断</div>'+cross.map(function(c){return'<div class="cross-alert '+c.type+'">'+escapeHtml(c.text)+'</div>'}).join('');
        if(ringsDiv&&ringsDiv.parentNode)ringsDiv.parentNode.insertBefore(crossDiv,ringsDiv.nextSibling);
      }
    }else{
    // Score count-up + haptic
    var scEl=homeView.querySelector('#homeScoreDisplay');if(scEl){var sm=getCurrentMember();if(sm){var cs=computeScore(sm);if(cs>=0){animateCountUp(scEl,cs,800);haptic('success')}}}
    }
  var m=getCurrentMember();if(m&&!isFamilyMode()){
    var td0=getTodayData(m.id),allFoods0=td0.meals?td0.meals.reduce(function(a,ml){return a.concat(ml.foods)},[]):[];
    var na0=getSodiumEstimate(td0.meals),fe0=getFructoseEstimate(td0.meals);
    var pw0=getPurineWarnings(allFoods0);
    var conds=(m.chronicConditions||[]).filter(function(c){return c!=='无'});
    if(conds.length>0){
      var cdHtml='<div class="card-title">🏥 慢病管理</div><div class="condition-dashboard">';
      conds.forEach(function(c){var cfg=DISEASE_CONFIG[c];if(!cfg)return;
        var status='good',label='正常';
        if(c==='hypertension'||c==='高血压'){if(na0>cfg.maxSodium){status='danger';label='钠'+na0+'mg 超标'}else if(na0>cfg.maxSodium*0.8){status='warning';label='钠'+na0+'mg 接近上限'}else{label='钠'+na0+'mg'}}
        else if(c==='gout'){if(pw0.high.length>0){status='danger';label='高嘌呤食物!'}else if(pw0.medium.length>2){status='warning';label='嘌呤偏高'}}
        else if(c==='fattyLiver'){if(fe0>cfg.maxFructose){status='danger';label='果糖'+fe0+'g 超标'}else if(fe0>cfg.maxFructose*0.7){status='warning';label='果糖'+fe0+'g 偏高'}else{label='果糖'+fe0+'g'}}
        cdHtml+='<div class="condition-card '+status+'"><span class="condition-icon">'+cfg.icon+'</span><div class="condition-body"><div class="condition-name">'+cfg.name+'</div><div class="condition-limit">'+label+'</div></div></div>';
      });
      cdHtml+='</div>';
      var adv=getConditionAdvice(m);if(adv.length>0){cdHtml+='<div style="margin-top:8px;font-size:var(--font-xs);color:var(--text-secondary);">'+adv.map(function(a){return'<div style="padding:4px 0;">'+a+'</div>'}).join('')+'</div>'}
      var cd=document.createElement('div');cd.className='card stagger-in';cd.innerHTML=cdHtml;
      var grid2a=homeView.querySelector('.grid-2');if(grid2a&&grid2a.parentNode)grid2a.parentNode.insertBefore(cd,grid2a);
      if(conds.indexOf('gout')>=0&&pw0.high.length>0){var pa=document.createElement('div');pa.className='purine-alert stagger-in';pa.innerHTML='⚠️ 高嘌呤风险：'+pw0.high.map(function(f){return'<span class="purine-food-tag">'+escapeHtml(f)+'</span>'}).join('');if(grid2a&&grid2a.parentNode)grid2a.parentNode.insertBefore(pa,grid2a)}
      if((conds.indexOf('hypertension')>=0||conds.indexOf('高血压')>=0)&&na0>1000){var sw=document.createElement('div');sw.className='hidden-salt-warning stagger-in';sw.innerHTML='🧂 隐形盐提醒：今日钠约'+na0+'mg，注意酱油、蚝油、味精中的隐形盐';if(grid2a&&grid2a.parentNode)grid2a.parentNode.insertBefore(sw,grid2a)}
    }
    var p=aiConfig.personality||{};var sl={warm:'温暖贴心',professional:'严谨专业',humorous:'幽默风趣'};
    var pc=document.createElement('div');pc.className='persona-card stagger-in';
    pc.innerHTML='<div class="persona-avatar">'+(p.avatar||'🤖')+'</div><div class="persona-info"><div class="persona-name">'+escapeHtml(p.name||'小智')+' · '+(sl[p.greetingStyle||'warm']||'温暖贴心')+'</div><div class="persona-greeting">我是你的私人营养管家，随时帮你把关饮食健康~</div></div>';
    if(grid2a&&grid2a.parentNode)grid2a.parentNode.insertBefore(pc,grid2a);
    // Food preference chips
    var prefs=aiConfig.memory&&aiConfig.memory.preferences?aiConfig.memory.preferences:{likes:[],dislikes:[]};
    if(prefs.likes.length+prefs.dislikes.length>0){
      var prefDiv=document.createElement('div');prefDiv.className='preference-chips stagger-in';prefDiv.style.cssText='display:flex;flex-wrap:wrap;gap:6px;align-items:center;padding:8px 0;';
      prefDiv.innerHTML='<span style="font-size:var(--font-xs);color:var(--text-secondary);margin-right:4px;">口味偏好:</span>'+
        prefs.likes.slice(-5).map(function(f){return'<span class="like-chip" style="cursor:pointer" data-food="'+escapeHtml(f)+'" title="点击取消喜欢">👍 '+escapeHtml(f)+'</span>'}).join('')+
        prefs.dislikes.slice(-5).map(function(f){return'<span class="dislike-chip" style="cursor:pointer" data-food="'+escapeHtml(f)+'" title="点击取消不喜欢">👎 '+escapeHtml(f)+'</span>'}).join('');
      if(grid2a&&grid2a.parentNode)grid2a.parentNode.insertBefore(prefDiv,grid2a);
      prefDiv.querySelectorAll('.like-chip,.dislike-chip').forEach(function(chip){chip.onclick=function(){var food=chip.dataset.food;var isLike=chip.classList.contains('like-chip');updatePreferences(food,isLike?'dislike':'like');chip.remove();if(!prefDiv.querySelector('.like-chip,.dislike-chip'))prefDiv.remove()}});
    }
    // Wire food chip like/dislike in recommendation cards
    setTimeout(function(){
      homeView.querySelectorAll('.ai-card .food-chip').forEach(function(chip){
        if(chip.querySelector('.pref-toggle'))return;
        var foodName=chip.textContent.trim();
        var lk=document.createElement('span');lk.className='pref-toggle';lk.style.cssText='cursor:pointer;font-size:0.7rem;margin-left:2px;opacity:0.5;';
        lk.textContent=prefs.likes.indexOf(foodName)>=0?'❤️':(prefs.dislikes.indexOf(foodName)>=0?'💔':'🤍');
        lk.title='点击切换喜好';
        chip.appendChild(lk);
        lk.onclick=function(e){e.stopPropagation();e.preventDefault();
          if(prefs.likes.indexOf(foodName)>=0){updatePreferences(foodName,'dislike');lk.textContent='💔'}
          else if(prefs.dislikes.indexOf(foodName)>=0){updatePreferences(foodName,'like');lk.textContent='❤️'}
          else{updatePreferences(foodName,'like');lk.textContent='❤️'}
        };
      });
    },100);
    var insights=proactiveCheck(m);
    if(insights.length>0){insights.forEach(function(ins){var ib=document.createElement('div');ib.className='insight-bubble '+(ins.action==='warn'?'warn':ins.action==='recommend'?'tip':'info')+' stagger-in';ib.innerHTML='<span class="insight-icon">'+(ins.icon||'💡')+'</span><span class="insight-text">'+escapeHtml(ins.text)+'</span>';ib.onclick=function(){if(ins.action==='recommend')switchView('meals');else if(ins.action==='water')addWater(250)};if(grid2a&&grid2a.parentNode)grid2a.parentNode.insertBefore(ib,grid2a)})}
  }
    var grid2 = homeView.querySelector('.grid-2'); if(!grid2) return;
    var ac = renderAchievements(true);
    if(ac){var a=document.createElement('div');a.className='card stagger-in';a.innerHTML=ac;grid2.parentNode&&grid2.parentNode.insertBefore(a,grid2)}
    var sd=document.createElement('div');sd.innerHTML=renderSeasonalSection();var sc=sd.firstElementChild;if(sc&&grid2.parentNode)grid2.parentNode.insertBefore(sc,grid2);
    // TCM seasonal term card
    var term=getCurrentSolarTerm();
    if(term){
      var tc=document.createElement('div');tc.className='seasonal-term-card stagger-in';
      tc.innerHTML='<span style="font-size:1.5rem;">'+term.emoji+'</span> <span class="term-name">'+escapeHtml(term.name)+'</span><div class="term-advice">'+escapeHtml(term.advice)+'</div>';
      grid2.parentNode&&grid2.parentNode.insertBefore(tc,grid2.nextSibling);
    }
    // Shanghuo indicator
    var shHtml=renderShanghuoIndicator(m);
    if(shHtml){
      var shDiv=document.createElement('div');shDiv.className='stagger-in';
      shDiv.innerHTML=shHtml;var shEl=shDiv.firstElementChild;
      if(shEl&&grid2&&grid2.parentNode){grid2.parentNode.insertBefore(shEl,grid2.nextSibling)}
    }
    staggerCards();
  };
  window.postRenderMeals = function(){
    var mv=document.getElementById('view-meals');if(!mv||mv.querySelector('#voiceMealBtn'))return;
    var wr=mv.querySelector('.water-row');if(wr){var cr=document.createElement('div');cr.className='water-custom-row';cr.innerHTML='<input type="number" class="water-custom-input" id="waterCustomInput2" placeholder="自定义" min="50" max="1000" step="10" value="250"><button class="water-custom-btn" id="waterCustomBtn2">+自定义</button>';wr.parentNode.insertBefore(cr,wr.nextSibling);document.getElementById('waterCustomBtn2').onclick=function(){var ci=document.getElementById('waterCustomInput2');var ml=parseInt(ci.value)||250;addWater(Math.min(1000,Math.max(50,ml)))}}
    var ab=document.getElementById('addMealBtn');if(ab){var vb=document.createElement('button');vb.className='btn btn-outline btn-sm';vb.id='voiceMealBtn';vb.textContent='🎤 语音记录';vb.style.marginTop='8px';vb.onclick=function(){startVoiceInput(function(text){parseVoiceMeal(text,function(foods){if(foods.length)addMeal('加餐',foods)})})};ab.parentNode.insertBefore(vb,ab.nextSibling)}
  };
  window.postRenderStats = function(){
    var gh=$('goHistoryBtn');if(gh)gh.onclick=function(){switchView('history')};
    var sv=document.getElementById('view-stats');if(!sv||sv.querySelector('#nutrientDetailCard'))return;var m=getCurrentMember();if(!m||isFamilyMode())return;
    var conds=(m.chronicConditions||[]).filter(function(c){return c!=='无'});
    if(conds.length>0){
      var limits=getDiseaseLimits(m);var td=getTodayData(m.id);
      var na=getSodiumEstimate(td.meals),sf=getSaturatedFatEstimate(td.meals);
      var dl=document.createElement('div');dl.className='card stagger-in';dl.id='diseaseLimitsCard';
      dl.innerHTML='<div class="card-title">🎯 慢病日限额</div>'+conds.map(function(c){var cfg=DISEASE_CONFIG[c];if(!cfg)return'';var items=[];if(cfg.maxSodium)items.push('钠<'+cfg.maxSodium+'mg(今'+na+'mg)');if(cfg.maxSaturatedFat)items.push('饱和脂肪<'+cfg.maxSaturatedFat+'g(今'+sf+'g)');if(cfg.maxAddedSugar)items.push('添加糖<'+cfg.maxAddedSugar+'g');return'<div style="font-size:var(--font-sm);padding:6px 0;border-bottom:1px solid var(--border);"><span>'+cfg.icon+' '+cfg.name+'</span><span style="color:var(--text-secondary);float:right;">'+items.join(' | ')+'</span></div>'}).join('')+'<p style="font-size:var(--font-xs);color:var(--text-muted);margin-top:6px;">限额基于临床指南，钠/饱和脂肪为估算值</p>';
      var last=sv.lastElementChild;if(last)last.parentNode.insertBefore(dl,last.nextSibling);else sv.appendChild(dl);
    }
    var nc=document.createElement('div');nc.className='card stagger-in';nc.id='nutrientDetailCard';nc.innerHTML='<div class="card-title">🔬 微量营养素估算</div>'+renderNutrientDetail(m)+'<p style="font-size:var(--font-xs);color:var(--text-muted);margin-top:4px;">基于食物类别估算，仅供参考</p>';
    var last=sv.lastElementChild;if(last)last.parentNode.insertBefore(nc,last.nextSibling);else sv.appendChild(nc);
    staggerCards();
  };
  window.postRenderHistory = function(){
    var hv=document.getElementById('view-history');if(!hv||hv.querySelector('#trendCard'))return;var m=getCurrentMember();if(!m||isFamilyMode())return;
    var his=appData.historyByMember[m.id]||{};
    var entries=Object.entries(his).filter(function(e){var v=e[1];return typeof v==='number'&&!isNaN(v)&&isFinite(v)&&v>=0&&v<=100}).sort(function(a,b){return b[0].localeCompare(a[0])}).slice(0,90);
    if(entries.length>=14){
      var tc=document.createElement('div');tc.className='card stagger-in';tc.id='trendCard';tc.innerHTML='<div class="card-title">📈 长期趋势</div><div class="trend-period-tabs" id="trendPeriodTabs"><button class="trend-period-tab active" data-days="30">30天</button><button class="trend-period-tab" data-days="90">90天</button></div><div class="trend-chart-wrap"><canvas id="trendChart"></canvas></div>';
      var eb=document.getElementById('exportReportBtn');if(eb)eb.parentNode.insertBefore(tc,eb);else hv.appendChild(tc);
      function drawTrend(days){var data=entries.slice(0,days).reverse();var canvas=document.getElementById('trendChart');if(!canvas||typeof Chart==='undefined')return;if(window._trendChartInstance){try{window._trendChartInstance.destroy()}catch(ignore){}window._trendChartInstance=null}var cleanData=data.map(function(d){var v=d[1];return isFinite(v)?v:0});var cleanLabels=data.map(function(d){return d[0].slice(5)});if(cleanData.length===0)return;try{window._trendChartInstance=new Chart(canvas,{type:'line',data:{labels:cleanLabels,datasets:[{data:cleanData,borderColor:'#22c55e',backgroundColor:'rgba(34,197,94,0.08)',fill:true,tension:0.3,pointRadius:3,pointBackgroundColor:data.map(function(d){try{return getRatingInfo(isFinite(d[1])?d[1]:0).color}catch(ignore){return'#22c55e'}})}]},options:{responsive:true,maintainAspectRatio:false,plugins:{legend:{display:false}},scales:{y:{min:0,max:100}}}})}catch(e){console.error('Trend chart error:',e)}}
      chartTimers.push(setTimeout(function(){drawTrend(30)},200));
      setTimeout(function(){document.querySelectorAll('.trend-period-tab').forEach(function(tab){tab.onclick=function(){document.querySelectorAll('.trend-period-tab').forEach(function(t){t.classList.remove('active')});tab.classList.add('active');drawTrend(parseInt(tab.dataset.days))}})},300);
    }
    // Medical report button
    var mr=document.createElement('button');mr.className='medical-report-btn stagger-in';mr.id='doctorReportBtn';mr.textContent='🏥 生成临床周报';mr.style.marginTop='12px';mr.onclick=showDoctorReportModal;
    hv.appendChild(mr);
  };
  window.postRenderSettings = function(){
    var sv=document.getElementById('view-settings');if(!sv||sv.querySelector('#familyReportBtn'))return;
    // AI Persona settings
    var p=aiConfig.personality||{};
    var styleOpts={warm:'温暖贴心',professional:'严谨专业',humorous:'幽默风趣'};
    var personaCard=document.createElement('div');personaCard.className='card stagger-in';
    personaCard.innerHTML='<div class="card-title">🎭 AI 人格设置</div><div style="margin-bottom:8px;"><span style="font-size:var(--font-xs);color:var(--text-secondary);">AI昵称</span><input id="personaName" class="apple-input" value="'+escapeHtml(p.name||'小智')+'" placeholder="AI昵称" style="width:100%;margin-top:4px;"></div><div style="margin-bottom:8px;"><span style="font-size:var(--font-xs);color:var(--text-secondary);">对话风格</span><div style="display:flex;gap:6px;margin-top:4px;">'+Object.keys(styleOpts).map(function(k){return'<button class="btn btn-sm '+(p.greetingStyle===k?'btn-primary':'btn-outline')+' persona-style-btn" data-style="'+k+'">'+styleOpts[k]+'</button>'}).join('')+'</div></div><div style="margin-bottom:8px;"><span style="font-size:var(--font-xs);color:var(--text-secondary);">AI头像</span><div style="display:flex;gap:8px;margin-top:4px;font-size:1.5rem;" id="personaAvatarPicker">'+['🤖','👨‍⚕️','👩‍🍳','🧑‍🔬','🫶','😊','🦉','🐼'].map(function(a){return'<span class="avatar-option" data-avatar="'+a+'" style="cursor:pointer;padding:4px;border-radius:8px;'+(p.avatar===a?'background:var(--green-light);border:2px solid var(--green);':'border:2px solid transparent;')+'">'+a+'</span>'}).join('')+'</div></div><button class="btn btn-primary btn-sm btn-block" id="savePersonaBtn">💾 保存人格</button>';
    var cards=sv.querySelectorAll('.card');var dc=cards[cards.length-1];if(!dc)return;
    dc.parentNode.insertBefore(personaCard,dc);
    // Bind persona events
    document.getElementById('savePersonaBtn').onclick=function(){
      aiConfig.personality=aiConfig.personality||{name:'小智',avatar:'🤖',greetingStyle:'warm'};
      aiConfig.personality.name=document.getElementById('personaName').value.trim()||'小智';
      saveAiConfig();showToast('✅ AI人格已保存');
    };
    document.querySelectorAll('.persona-style-btn').forEach(function(b){b.onclick=function(){document.querySelectorAll('.persona-style-btn').forEach(function(x){x.className='btn btn-sm btn-outline persona-style-btn'});b.className='btn btn-sm btn-primary persona-style-btn';aiConfig.personality.greetingStyle=b.dataset.style;}});
    document.querySelectorAll('.avatar-option').forEach(function(s){s.onclick=function(){document.querySelectorAll('.avatar-option').forEach(function(x){x.style.background='';x.style.border='2px solid transparent'});s.style.background='var(--green-light)';s.style.border='2px solid var(--green)';aiConfig.personality.avatar=s.dataset.avatar;}});
    // Preference chips display
    var prefs=aiConfig.memory&&aiConfig.memory.preferences||{};
    var prefCard=document.createElement('div');prefCard.className='card stagger-in';
    var likesHtml=(prefs.likes||[]).slice(0,10).map(function(f){return'<span class="like-chip">👍 '+escapeHtml(f)+'</span>'}).join('')||'<span style="color:var(--text-muted);font-size:var(--font-xs);">暂无偏好记录</span>';
    var dislikesHtml=(prefs.dislikes||[]).slice(0,10).map(function(f){return'<span class="dislike-chip">👎 '+escapeHtml(f)+'</span>'}).join('')||'<span style="color:var(--text-muted);font-size:var(--font-xs);">暂无记录</span>';
    prefCard.innerHTML='<div class="card-title">🍽️ AI 食物偏好</div><div style="font-size:var(--font-xs);color:var(--text-secondary);margin-bottom:4px;">喜欢的食物</div><div class="preference-chips">'+likesHtml+'</div><div style="font-size:var(--font-xs);color:var(--text-secondary);margin:8px 0 4px;">不喜欢的食物</div><div class="preference-chips">'+dislikesHtml+'</div><button class="btn btn-outline btn-sm btn-block" id="clearPrefsBtn" style="margin-top:8px;">🔄 重置偏好</button>';
    dc.parentNode.insertBefore(prefCard,dc);
    document.getElementById('clearPrefsBtn').onclick=function(){aiConfig.memory.preferences={likes:[],dislikes:[],allergies:[]};saveAiConfig();renderSettings();showToast('偏好已重置')};
    var ac=document.createElement('div');ac.className='card stagger-in';ac.innerHTML='<div class="card-title">🏆 成就系统</div>'+renderAchievements(false);dc.parentNode.insertBefore(ac,dc);
    var rc=document.createElement('div');rc.className='card stagger-in';rc.innerHTML='<div class="card-title">📊 家庭报告</div><p style="font-size:var(--font-sm);color:var(--text-secondary);margin-bottom:8px;">查看本月全家营养汇总</p><button class="btn btn-outline btn-sm btn-block" id="familyReportBtn">📊 查看月度报告</button>';dc.parentNode.insertBefore(rc,dc);document.getElementById('familyReportBtn').onclick=showFamilyMonthlyReport;
    // TCM quiz button
    var tcmCard=document.createElement('div');tcmCard.className='card stagger-in';
    tcmCard.innerHTML='<div class="card-title">🏯 中医体质</div><p style="font-size:var(--font-xs);color:var(--text-secondary);margin-bottom:8px;">通过9道题快速了解你的中医体质类型</p><button class="btn btn-outline btn-sm btn-block" id="tcmQuizBtn">🏯 进行体质测评</button>';
    dc.parentNode.insertBefore(tcmCard,dc);
    document.getElementById('tcmQuizBtn').onclick=showTCMQuiz;
    // Supplement manager
    var m=getCurrentMember();if(m&&!isFamilyMode()){
      var supps=getSupplementSchedule(m.id);
      var suppCard=document.createElement('div');suppCard.className='card stagger-in';
      var suppHtml='<div class="card-title">💊 补剂管理</div>';
      if(supps.length>0){
        suppHtml+='<div class="supplement-schedule">'+supps.map(function(s){return'<div class="supplement-item'+(s.taken?' taken':'')+'"><span class="supp-icon">💊</span><div class="supp-body"><span>'+escapeHtml(s.name)+'</span><span class="supp-dose">'+s.dosage+s.unit+' · '+s.frequency+'</span></div><button class="btn btn-sm '+(s.taken?'btn-outline':'btn-primary')+' supp-toggle-btn" data-id="'+s.id+'" style="font-size:var(--font-xs);">'+(s.taken?'✅ 已服':'⭕ 服用')+'</button></div>'}).join('')+'</div>';
      }else{suppHtml+='<p style="font-size:var(--font-xs);color:var(--text-muted);margin-bottom:8px;">暂无补剂记录</p>'}
      suppHtml+='<button class="btn btn-outline btn-sm btn-block" id="addSupplementBtn" style="margin-top:8px;">➕ 添加补剂</button>';
      suppCard.innerHTML=suppHtml;
      dc.parentNode.insertBefore(suppCard,dc);
      document.getElementById('addSupplementBtn').onclick=function(){
        var sname=prompt('补剂名称（如：维生素D、鱼油）');if(!sname||!sname.trim())return;
        var dosage=prompt('每次剂量（数字）','500');if(!dosage)return;
        var unit=prompt('单位（mg/片/粒/ml/IU）','mg');if(!unit)return;
        addSupplement(sname.trim(),parseFloat(dosage)||500,unit.trim());
        renderSettings();
      };
      document.querySelectorAll('.supp-toggle-btn').forEach(function(b){b.onclick=function(){toggleSupplementTaken(b.dataset.id);renderSettings()}});
    }
    staggerCards();
  };
})();
